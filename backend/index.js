const fs = require("fs");
const path = require("path");
const http = require("http");
const crypto = require("crypto");
const nodemailer = require("nodemailer");
const { ImapFlow } = require("imapflow");

function loadEnvFile() {
  const envPath = path.join(__dirname, ".env");

  if (!fs.existsSync(envPath)) {
    return;
  }

  const fileContent = fs.readFileSync(envPath, "utf8");
  const lines = fileContent.split(/\r?\n/);

  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) {
      continue;
    }

    const separatorIndex = trimmed.indexOf("=");
    if (separatorIndex === -1) {
      continue;
    }

    const key = trimmed.slice(0, separatorIndex).trim();
    const value = trimmed.slice(separatorIndex + 1).trim();

    if (!process.env[key]) {
      process.env[key] = value;
    }
  }
}

loadEnvFile();

const PORT = Number(process.env.PORT) || 3690;
const ADMIN_USERNAME = process.env.ADMIN_USERNAME || "admin";
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || "admin";
const SMTP_HOST = process.env.SMTP_HOST || "";
const SMTP_PORT = Number(process.env.SMTP_PORT) || 587;
const SMTP_SECURE =
  process.env.SMTP_SECURE !== undefined
    ? String(process.env.SMTP_SECURE || "false") === "true"
    : SMTP_PORT === 465;
const SMTP_USER = process.env.SMTP_USER || "";
const SMTP_PASS = process.env.SMTP_PASS || "";
const SMTP_FROM = process.env.SMTP_FROM || SMTP_USER;
const IMAP_HOST = process.env.IMAP_HOST || SMTP_HOST;
const IMAP_PORT = Number(process.env.IMAP_PORT) || 993;
const IMAP_SECURE =
  process.env.IMAP_SECURE !== undefined
    ? String(process.env.IMAP_SECURE || "true") === "true"
    : IMAP_PORT === 993;
const OTP_EXPIRY_MS = 10 * 60 * 1000;
const pendingSignups = new Map();
const USERS_FILE_PATH = path.join(__dirname, "data", "users.json");
const EMAIL_CREDENTIALS_FILE_PATH = path.join(
  __dirname,
  "data",
  "emailCredentials.json",
);
const MAILS_FILE_PATH = path.join(__dirname, "data", "mails.json");
const SESSIONS_FILE_PATH = path.join(__dirname, "data", "sessions.json");
const SESSION_TTL_MS = 24 * 60 * 60 * 1000;

const transporter =
  SMTP_HOST && SMTP_USER && SMTP_PASS
    ? nodemailer.createTransport({
        host: SMTP_HOST,
        port: SMTP_PORT,
        secure: SMTP_SECURE,
        auth: {
          user: SMTP_USER,
          pass: SMTP_PASS,
        },
      })
    : null;

function sendJson(res, statusCode, payload) {
  res.writeHead(statusCode, {
    "Content-Type": "application/json",
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "GET,POST,OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
  });
  res.end(JSON.stringify(payload));
}

function parseJsonBody(req) {
  return new Promise((resolve, reject) => {
    let data = "";

    req.on("data", (chunk) => {
      data += chunk;
    });

    req.on("end", () => {
      if (!data) {
        resolve({});
        return;
      }

      try {
        const parsed = JSON.parse(data);
        resolve(parsed);
      } catch (error) {
        reject(new Error("Invalid JSON body"));
      }
    });

    req.on("error", () => {
      reject(new Error("Failed to read request body"));
    });
  });
}

function generateOtp() {
  return String(Math.floor(100000 + Math.random() * 900000));
}

function createPasswordHash(password) {
  return crypto.createHash("sha256").update(password).digest("hex");
}

function generateUserId() {
  return crypto.randomUUID();
}

function generateLoginNonce() {
  return String(100000 + crypto.randomInt(900000));
}

function ensureUsersFile() {
  const usersDirectory = path.dirname(USERS_FILE_PATH);

  if (!fs.existsSync(usersDirectory)) {
    fs.mkdirSync(usersDirectory, { recursive: true });
  }

  if (!fs.existsSync(USERS_FILE_PATH)) {
    fs.writeFileSync(USERS_FILE_PATH, "[]", "utf8");
  }
}

function loadUsers() {
  ensureUsersFile();
  const rawFile = fs.readFileSync(USERS_FILE_PATH, "utf8");
  const parsed = JSON.parse(rawFile);

  if (!Array.isArray(parsed)) {
    throw new Error("Invalid users.json format. Expected a JSON array.");
  }

  let updated = false;
  const normalized = parsed.map((user) => {
    if (user && typeof user === "object" && !user.userId) {
      updated = true;
      return {
        ...user,
        userId: generateUserId(),
      };
    }
    return user;
  });

  if (updated) {
    saveUsers(normalized);
  }

  return normalized;
}

function saveUsers(users) {
  fs.writeFileSync(USERS_FILE_PATH, JSON.stringify(users, null, 2), "utf8");
}

function ensureEmailCredentialsFile() {
  const dir = path.dirname(EMAIL_CREDENTIALS_FILE_PATH);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  if (!fs.existsSync(EMAIL_CREDENTIALS_FILE_PATH)) {
    fs.writeFileSync(EMAIL_CREDENTIALS_FILE_PATH, "[]", "utf8");
  }
}

function loadEmailCredentials() {
  ensureEmailCredentialsFile();
  const raw = fs.readFileSync(EMAIL_CREDENTIALS_FILE_PATH, "utf8");
  const parsed = JSON.parse(raw);
  if (!Array.isArray(parsed)) {
    throw new Error("Invalid emailCredentials.json format. Expected a JSON array.");
  }
  return parsed;
}

function saveEmailCredentials(rows) {
  ensureEmailCredentialsFile();
  fs.writeFileSync(
    EMAIL_CREDENTIALS_FILE_PATH,
    JSON.stringify(rows, null, 2),
    "utf8",
  );
}

function ensureMailsFile() {
  const dir = path.dirname(MAILS_FILE_PATH);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  if (!fs.existsSync(MAILS_FILE_PATH)) {
    fs.writeFileSync(MAILS_FILE_PATH, "[]", "utf8");
  }
}

function loadMails() {
  ensureMailsFile();
  const raw = fs.readFileSync(MAILS_FILE_PATH, "utf8");
  const parsed = JSON.parse(raw);
  if (!Array.isArray(parsed)) {
    throw new Error("Invalid mails.json format. Expected a JSON array.");
  }
  return parsed;
}

function saveMails(rows) {
  ensureMailsFile();
  fs.writeFileSync(MAILS_FILE_PATH, JSON.stringify(rows, null, 2), "utf8");
}

function ensureSessionsFile() {
  const dir = path.dirname(SESSIONS_FILE_PATH);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  if (!fs.existsSync(SESSIONS_FILE_PATH)) {
    fs.writeFileSync(SESSIONS_FILE_PATH, "[]", "utf8");
  }
}

function loadSessions() {
  ensureSessionsFile();
  const raw = fs.readFileSync(SESSIONS_FILE_PATH, "utf8");
  const parsed = JSON.parse(raw);
  if (!Array.isArray(parsed)) {
    throw new Error("Invalid sessions.json format. Expected a JSON array.");
  }
  return parsed;
}

function saveSessions(rows) {
  ensureSessionsFile();
  fs.writeFileSync(SESSIONS_FILE_PATH, JSON.stringify(rows, null, 2), "utf8");
}

function isSessionExpired(session) {
  const lastSeen = Number(new Date(session.lastSeenAt || 0).getTime());
  return !Number.isFinite(lastSeen) || Date.now() - lastSeen > SESSION_TTL_MS;
}

function normalizeRecipientList(value) {
  return String(value || "")
    .split(/[;,]/)
    .map((part) => part.trim().toLowerCase())
    .filter(Boolean)
    .join(", ");
}

function parseRecipientAddresses(value) {
  return String(value || "")
    .split(/[;,]/)
    .map((part) => part.trim().toLowerCase())
    .filter(Boolean);
}

function normalizeSubjectForThread(value) {
  let subject = String(value || "").trim();
  while (/^(re|fwd)\s*:\s*/i.test(subject)) {
    subject = subject.replace(/^(re|fwd)\s*:\s*/i, "").trim();
  }
  return subject.toLowerCase();
}

function decodeQuotedPrintable(input) {
  const normalized = String(input || "")
    .replace(/=\r?\n/g, "")
    .replace(/=([A-Fa-f0-9]{2})/g, (_, hex) =>
      String.fromCharCode(parseInt(hex, 16)),
    );
  return normalized;
}

function htmlToPlainText(html) {
  return String(html || "")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<\/p>/gi, "\n\n")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/\r/g, "")
    .replace(/[ \t]+\n/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

function extractBodyFromRawSource(sourceBuffer) {
  const raw = Buffer.isBuffer(sourceBuffer)
    ? sourceBuffer.toString("utf8")
    : String(sourceBuffer || "");
  if (!raw.trim()) {
    return "";
  }

  const splitIndex = raw.search(/\r?\n\r?\n/);
  const bodySection = splitIndex >= 0 ? raw.slice(splitIndex).trim() : raw.trim();

  const textPlainMatch = bodySection.match(
    /Content-Type:\s*text\/plain[\s\S]*?\r?\n\r?\n([\s\S]*?)(?=\r?\n--[^\r\n]+|$)/i,
  );
  if (textPlainMatch && textPlainMatch[1]) {
    return decodeQuotedPrintable(textPlainMatch[1]).trim();
  }

  const textHtmlMatch = bodySection.match(
    /Content-Type:\s*text\/html[\s\S]*?\r?\n\r?\n([\s\S]*?)(?=\r?\n--[^\r\n]+|$)/i,
  );
  if (textHtmlMatch && textHtmlMatch[1]) {
    const decoded = decodeQuotedPrintable(textHtmlMatch[1]);
    const plain = htmlToPlainText(decoded);
    if (plain) {
      return plain;
    }
  }

  const decodedBody = decodeQuotedPrintable(bodySection);
  const asPlain = htmlToPlainText(decodedBody);
  return asPlain || decodedBody.trim();
}

function logMailRowsToTerminal(label, rows) {
  if (!Array.isArray(rows) || rows.length === 0) {
    console.log(`[MAILFLOW] ${label}: no emails`);
    return;
  }
  console.log(`[MAILFLOW] ${label}: ${rows.length} email(s)`);
  rows.forEach((mail) => {
    const folder = String(mail.folder || "").toLowerCase();
    const from = String(mail?.from?.email || "");
    const to = String(mail.to || "");
    const cc = String(mail.cc || "");
    const bcc = String(mail.bcc || "");
    const subject = String(mail.subject || "");
    const id = String(mail.id || "");
    console.log(
      `[MAILFLOW][${folder.toUpperCase()}] id=${id} from=${from} to=${to} cc=${cc} bcc=${bcc} subject="${subject}"`,
    );
  });
}

function findRecipientUserIds(recipientEmails) {
  const recipients = Array.isArray(recipientEmails) ? recipientEmails : [];
  if (recipients.length === 0) {
    return [];
  }
  const recipientSet = new Set(recipients.map((email) => String(email || "").toLowerCase()));
  const users = loadUsers();
  const credentials = loadEmailCredentials();
  const matchedUserIds = new Set();

  users.forEach((user) => {
    const userId = String(user.userId || "").trim();
    const email = String(user.email || "").trim().toLowerCase();
    if (!userId) return;
    if (email && recipientSet.has(email)) {
      matchedUserIds.add(userId);
    }
  });

  credentials.forEach((row) => {
    const userId = String(row.userId || "").trim();
    const email = String(row.email || "").trim().toLowerCase();
    if (!userId) return;
    if (email && recipientSet.has(email)) {
      matchedUserIds.add(userId);
    }
  });

  return Array.from(matchedUserIds);
}

async function syncInboxForCredential({ credential, userId, mails }) {
  const mailboxEmail = String(credential.email || "").trim().toLowerCase();
  if (!mailboxEmail || !String(credential.password || "").trim()) {
    return 0;
  }
  const incomingPort = Number(credential.incomingPort || 993);
  const incomingHost = String(
    credential.incomingHost || credential.smtpHost || IMAP_HOST || "",
  ).trim();
  const client = new ImapFlow({
    host: incomingHost,
    port: incomingPort,
    secure: incomingPort === 993 ? true : IMAP_SECURE,
    auth: {
      user: mailboxEmail,
      pass: String(credential.password || ""),
    },
    logger: false,
  });

  let added = 0;
  try {
    await client.connect();
    const lock = await client.getMailboxLock("INBOX");
    try {
      const exists = Number(client.mailbox?.exists || 0);
      const start = Math.max(1, exists - 49);
      const range = `${start}:*`;
      for await (const msg of client.fetch(range, {
        uid: true,
        envelope: true,
        internalDate: true,
        flags: true,
        source: true,
      })) {
        const externalUid = String(msg.uid || "");
        const duplicate = mails.some(
          (row) =>
            String(row.userId || "") === userId &&
            String(row.mailboxEmail || "").toLowerCase() === mailboxEmail &&
            String(row.externalUid || "") === externalUid,
        );
        if (duplicate) {
          continue;
        }
        const fromValue =
          Array.isArray(msg.envelope?.from) && msg.envelope.from.length > 0
            ? msg.envelope.from[0]
            : null;
        const toValues = Array.isArray(msg.envelope?.to) ? msg.envelope.to : [];
        const ccValues = Array.isArray(msg.envelope?.cc) ? msg.envelope.cc : [];
        const bccValues = Array.isArray(msg.envelope?.bcc) ? msg.envelope.bcc : [];
        const subject = String(msg.envelope?.subject || "(No subject)").trim();
        const to = toValues
          .map((v) => String(v.address || "").trim().toLowerCase())
          .filter(Boolean)
          .join(", ");
        const cc = ccValues
          .map((v) => String(v.address || "").trim().toLowerCase())
          .filter(Boolean)
          .join(", ");
        const bcc = bccValues
          .map((v) => String(v.address || "").trim().toLowerCase())
          .filter(Boolean)
          .join(", ");

        const extractedBody = extractBodyFromRawSource(msg.source);
        const normalizedBody = extractedBody || "(No body content available)";

        mails.unshift({
          id: crypto.randomUUID(),
          userId,
          mailboxEmail,
          externalUid,
          threadId: normalizeSubjectForThread(subject) || crypto.randomUUID(),
          from: {
            name: String(fromValue?.name || fromValue?.address || "Unknown Sender"),
            email: String(fromValue?.address || "").trim().toLowerCase(),
          },
          to,
          cc,
          bcc,
          subject,
          preview: normalizedBody.slice(0, 140),
          body: normalizedBody,
          timestamp: new Date(msg.internalDate || Date.now()).toISOString(),
          read:
            !!msg.flags &&
            typeof msg.flags.has === "function" &&
            msg.flags.has("\\Seen"),
          starred: false,
          folder: "inbox",
        });
        added += 1;
      }
    } finally {
      lock.release();
    }
  } finally {
    await client.logout().catch(() => {});
  }
  return added;
}

function buildInboxSyncCredentialsForUser(userId, mailboxEmail) {
  const targetMailbox = String(mailboxEmail || "").trim().toLowerCase();
  const ownerAliases = buildOwnerAliases(userId);
  const ownerUser = findRegisteredUserByIdOrEmail(userId);
  const ownerEmail = String(ownerUser?.email || "").trim().toLowerCase();

  const all = loadEmailCredentials().filter((row) => row && typeof row === "object");
  const owned = all.filter((row) => matchesOwnerAlias(ownerAliases, row.userId));

  const byEmail = new Map();
  const pushRow = (row) => {
    const email = String(row.email || "").trim().toLowerCase();
    if (!email) return;
    if (targetMailbox && email !== targetMailbox) return;
    if (!byEmail.has(email)) {
      byEmail.set(email, row);
    }
  };

  owned.forEach(pushRow);
  if (ownerEmail) {
    all
      .filter((row) => String(row.email || "").trim().toLowerCase() === ownerEmail)
      .forEach(pushRow);
  }

  return Array.from(byEmail.values());
}

let globalInboxSyncRunning = false;
async function runGlobalInboxSync() {
  if (globalInboxSyncRunning) {
    return;
  }
  globalInboxSyncRunning = true;
  try {
    const credentials = loadEmailCredentials().filter((row) => row && typeof row === "object");
    if (credentials.length === 0) {
      console.log("[MAILFLOW] Global inbox sync: no linked accounts.");
      return;
    }
    const mails = loadMails();
    let totalAdded = 0;
    for (const credential of credentials) {
      const userId = String(credential.userId || "").trim();
      if (!userId) {
        continue;
      }
      try {
        const added = await syncInboxForCredential({ credential, userId, mails });
        totalAdded += added;
      } catch (error) {
        console.log(
          `[MAILFLOW] Global sync failed mailbox=${credential.email} user=${userId}: ${String(
            error.message || error,
          )}`,
        );
      }
    }
    saveMails(mails);
    console.log(`[MAILFLOW] Global inbox sync completed. added=${totalAdded}`);
  } catch (error) {
    console.log(`[MAILFLOW] Global inbox sync crashed: ${String(error.message || error)}`);
  } finally {
    globalInboxSyncRunning = false;
  }
}

function findRegisteredUserByEmail(normalizedEmail) {
  const users = loadUsers();
  return users.find(
    (u) => String(u.email || "").trim().toLowerCase() === normalizedEmail,
  );
}

function findRegisteredUserById(userId) {
  const users = loadUsers();
  return users.find((u) => String(u.userId || "").trim() === userId);
}

function findRegisteredUserByIdOrEmail(value) {
  return findRegisteredUserById(value) || findRegisteredUserByEmail(value);
}

function buildOwnerAliases(value) {
  const raw = String(value || "").trim();
  const normalized = raw.toLowerCase();
  const owner = findRegisteredUserByIdOrEmail(normalized) || findRegisteredUserByIdOrEmail(raw);
  const aliases = new Set([raw, normalized]);
  if (owner) {
    aliases.add(String(owner.userId || "").trim());
    aliases.add(String(owner.userId || "").trim().toLowerCase());
    aliases.add(String(owner.email || "").trim());
    aliases.add(String(owner.email || "").trim().toLowerCase());
  }
  return aliases;
}

function matchesOwnerAlias(aliases, candidate) {
  const raw = String(candidate || "").trim();
  const normalized = raw.toLowerCase();
  return aliases.has(raw) || aliases.has(normalized);
}

async function sendOtpEmail(email, customerName, otp) {
  if (!transporter || !SMTP_FROM) {
    throw new Error("SMTP is not configured. Add SMTP credentials to backend .env.");
  }

  const html = `
    <div style="margin:0;padding:0;background:#f1f3f7;font-family:Arial,'Segoe UI',sans-serif;color:#0f172a;">
      <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="padding:28px 12px;">
        <tr>
          <td align="center">
            <table role="presentation" width="640" cellspacing="0" cellpadding="0" style="max-width:640px;background:#ffffff;border:1px solid #e2e8f0;border-radius:14px;overflow:hidden;">
              <tr>
                <td align="center" style="padding:34px 26px 16px 26px;">
                  <div style="width:72px;height:72px;border-radius:16px;background:linear-gradient(135deg,#4f46e5,#6366f1);display:inline-flex;align-items:center;justify-content:center;color:#ffffff;font-size:34px;font-weight:700;line-height:1;">
                    ✉
                  </div>
                  <h1 style="margin:20px 0 0 0;font-size:42px;line-height:1.2;font-weight:700;color:#3f5dd8;">
                    Verify Your Email Address
                  </h1>
                </td>
              </tr>
              <tr>
                <td style="padding:18px 42px 4px 42px;font-size:18px;line-height:1.6;color:#0f172a;">
                  <p style="margin:0 0 18px 0;">Hello ${customerName},</p>
                  <p style="margin:0 0 18px 0;">
                    You are required to enter the following one-time verification code to complete your MailFlow signup.
                    Please enter the code in <strong>10 minutes</strong>.
                  </p>
                  <p style="margin:0 0 8px 0;">Your verification code:</p>
                </td>
              </tr>
              <tr>
                <td align="center" style="padding:12px 32px 22px 32px;">
                  <div style="display:inline-block;padding:16px 28px;border-radius:12px;background:#eef2ff;border:1px solid #c7d2fe;font-size:44px;font-weight:800;letter-spacing:8px;color:#0f172a;">
                    ${otp}
                  </div>
                </td>
              </tr>
              <tr>
                <td style="padding:0 42px 30px 42px;">
                  <div style="height:1px;background:#e2e8f0;"></div>
                  <p style="margin:20px 0 0 0;font-size:14px;line-height:1.6;color:#475569;text-align:center;">
                    If this wasn't you, please ignore this email or contact support.<br/>
                    MailFlow Security Team
                  </p>
                </td>
              </tr>
            </table>
          </td>
        </tr>
      </table>
    </div>
  `;

  await transporter.sendMail({
    from: SMTP_FROM,
    to: email,
    subject: "MailFlow Verification Code",
    text: `Hello ${customerName}, your MailFlow verification code is ${otp}. This code expires in 10 minutes.`,
    html,
  });
}

const server = http.createServer(async (req, res) => {
  if (req.method === "OPTIONS") {
    sendJson(res, 204, {});
    return;
  }

  if (req.method === "POST" && req.url === "/api/admin/login") {
    try {
      const body = await parseJsonBody(req);
      const username = String(body.username || "").trim();
      const password = String(body.password || "");

      if (!username || !password) {
        sendJson(res, 400, {
          success: false,
          message: "Username and password are required.",
        });
        return;
      }

      if (username === ADMIN_USERNAME && password === ADMIN_PASSWORD) {
        sendJson(res, 200, {
          success: true,
          message: "Admin login successful.",
        });
        return;
      }

      sendJson(res, 401, {
        success: false,
        message: "Invalid username or password.",
      });
      return;
    } catch (error) {
      sendJson(res, 400, {
        success: false,
        message: error.message,
      });
      return;
    }
  }

  if (req.method === "POST" && req.url === "/api/auth/signup/start") {
    try {
      const body = await parseJsonBody(req);
      const customerName = String(body.customerName || "").trim();
      const contactNumber = String(body.contactNumber || "").trim();
      const email = String(body.email || "").trim().toLowerCase();
      const password = String(body.password || "");
      const confirmPassword = String(body.confirmPassword || "");

      if (!customerName || !contactNumber || !email || !password || !confirmPassword) {
        sendJson(res, 400, {
          success: false,
          message: "All fields are required.",
        });
        return;
      }

      if (!email.includes("@")) {
        sendJson(res, 400, {
          success: false,
          message: "Please enter a valid email address.",
        });
        return;
      }

      if (password.length < 6) {
        sendJson(res, 400, {
          success: false,
          message: "Password must be at least 6 characters.",
        });
        return;
      }

      if (password !== confirmPassword) {
        sendJson(res, 400, {
          success: false,
          message: "Passwords do not match.",
        });
        return;
      }

      const users = loadUsers();
      const existingUser = users.find((user) => user.email === email);

      if (existingUser) {
        sendJson(res, 409, {
          success: false,
          message: "An account already exists with this email.",
        });
        return;
      }

      const otp = generateOtp();
      const expiresAt = Date.now() + OTP_EXPIRY_MS;

      pendingSignups.set(email, {
        customerName,
        contactNumber,
        passwordHash: createPasswordHash(password),
        otp,
        expiresAt,
      });

      await sendOtpEmail(email, customerName, otp);

      sendJson(res, 200, {
        success: true,
        message: "OTP sent to your email.",
      });
      return;
    } catch (error) {
      const rawMessage = String(error.message || "");
      const smtpHandshakeFailed =
        rawMessage.toLowerCase().includes("greeting never received") ||
        rawMessage.toLowerCase().includes("ssl routines") ||
        rawMessage.toLowerCase().includes("wrong version number");

      sendJson(res, 500, {
        success: false,
        message: smtpHandshakeFailed
          ? "SMTP handshake failed. Check SMTP_PORT/SMTP_SECURE (use secure=true for port 465, or secure=false for port 587)."
          : error.message || "Failed to start signup.",
      });
      return;
    }
  }

  if (req.method === "POST" && req.url === "/api/auth/signup/verify") {
    try {
      const body = await parseJsonBody(req);
      const email = String(body.email || "").trim().toLowerCase();
      const otp = String(body.otp || "").trim();

      if (!email || !otp) {
        sendJson(res, 400, {
          success: false,
          message: "Email and OTP are required.",
        });
        return;
      }

      const pendingUser = pendingSignups.get(email);
      if (!pendingUser) {
        sendJson(res, 404, {
          success: false,
          message: "No pending signup found for this email.",
        });
        return;
      }

      if (Date.now() > pendingUser.expiresAt) {
        pendingSignups.delete(email);
        sendJson(res, 410, {
          success: false,
          message: "OTP expired. Please sign up again.",
        });
        return;
      }

      if (otp !== pendingUser.otp) {
        sendJson(res, 401, {
          success: false,
          message: "Invalid OTP.",
        });
        return;
      }

      const users = loadUsers();
      const duplicateUser = users.find((user) => user.email === email);

      if (duplicateUser) {
        pendingSignups.delete(email);
        sendJson(res, 409, {
          success: false,
          message: "An account already exists with this email.",
        });
        return;
      }

      users.push({
        userId: generateUserId(),
        customerName: pendingUser.customerName,
        contactNumber: pendingUser.contactNumber,
        email,
        passwordHash: pendingUser.passwordHash,
        createdAt: new Date().toISOString(),
      });
      saveUsers(users);

      pendingSignups.delete(email);

      sendJson(res, 200, {
        success: true,
        message: "Signup verified successfully.",
        user: {
          userId: users[users.length - 1].userId,
          customerName: users[users.length - 1].customerName,
          email: users[users.length - 1].email,
          plan: users[users.length - 1].plan || "Starter",
          status: users[users.length - 1].status || "active",
        },
      });
      return;
    } catch (error) {
      sendJson(res, 500, {
        success: false,
        message: error.message || "Failed to verify OTP.",
      });
      return;
    }
  }

  if (req.method === "POST" && req.url === "/api/auth/login") {
    try {
      const body = await parseJsonBody(req);
      const identifier = String(body.identifier || "").trim().toLowerCase();
      const password = String(body.password || "");
      const deviceId = String(body.deviceId || "").trim();

      if (!identifier || !password || !deviceId) {
        sendJson(res, 400, {
          success: false,
          message: "Username/email, password, and deviceId are required.",
        });
        return;
      }

      const users = loadUsers();
      const user = users.find((item) => {
        const email = String(item.email || "").trim().toLowerCase();
        const customerName = String(item.customerName || "").trim().toLowerCase();
        return email === identifier || customerName === identifier;
      });
      const userIndex = users.findIndex(
        (item) => String(item.userId || "") === String(user?.userId || ""),
      );

      if (!user) {
        sendJson(res, 401, {
          success: false,
          message: "Invalid username/email or password.",
        });
        return;
      }

      const incomingPasswordHash = createPasswordHash(password);
      if (incomingPasswordHash !== user.passwordHash) {
        sendJson(res, 401, {
          success: false,
          message: "Invalid username/email or password.",
        });
        return;
      }

      const existingLockDeviceId = String(user.activeDeviceId || "").trim();
      const existingLockSeenAt = Number(
        new Date(user.activeDeviceSeenAt || 0).getTime(),
      );
      const hasActiveLock =
        existingLockDeviceId &&
        Number.isFinite(existingLockSeenAt) &&
        Date.now() - existingLockSeenAt <= SESSION_TTL_MS;
      if (hasActiveLock && existingLockDeviceId !== deviceId) {
        console.log(
          `[MAILFLOW] Device takeover: user=${String(
            user.userId || "",
          )} oldDevice=${existingLockDeviceId} newDevice=${deviceId}`,
        );
      }

      const sessions = loadSessions();
      const activeSessions = sessions.filter(
        (s) =>
          s &&
          String(s.userId || "") === String(user.userId || "") &&
          !isSessionExpired(s),
      );
      const sessionForThisDevice = activeSessions.find(
        (s) => String(s.deviceId || "") === deviceId,
      );
      const activeOtherDevice = activeSessions.find(
        (s) => String(s.deviceId || "") !== deviceId,
      );
      const shouldEnforceSessionLock = !!hasActiveLock;
      if (activeOtherDevice && !sessionForThisDevice) {
        for (let i = sessions.length - 1; i >= 0; i -= 1) {
          const row = sessions[i];
          if (
            row &&
            String(row.userId || "") === String(user.userId || "") &&
            String(row.deviceId || "") !== deviceId
          ) {
            sessions.splice(i, 1);
          }
        }
      }

      const nowIso = new Date().toISOString();
      let sessionToken = "";
      if (sessionForThisDevice) {
        sessionForThisDevice.lastSeenAt = nowIso;
        sessionToken = String(sessionForThisDevice.sessionToken || "");
      } else {
        sessionToken = crypto.randomUUID();
        sessions.push({
          sessionToken,
          userId: user.userId,
          deviceId,
          createdAt: nowIso,
          lastSeenAt: nowIso,
        });
      }
      saveSessions(
        sessions.filter((s) => !isSessionExpired(s)),
      );

      if (userIndex !== -1) {
        const loginNonce = generateLoginNonce();
        users[userIndex] = {
          ...users[userIndex],
          activeDeviceId: deviceId,
          activeDeviceSeenAt: nowIso,
          loginNonce,
        };
        saveUsers(users);
      }

      sendJson(res, 200, {
        success: true,
        message: "Login successful.",
        sessionToken,
        user: {
          userId: user.userId,
          customerName: user.customerName,
          email: user.email,
          plan: user.plan || "Starter",
          status: user.status || "active",
          loginNonce:
            userIndex !== -1 ? String(users[userIndex].loginNonce || "") : "",
        },
      });
      return;
    } catch (error) {
      sendJson(res, 500, {
        success: false,
        message: error.message || "Failed to login.",
      });
      return;
    }
  }

  if (req.method === "POST" && req.url === "/api/auth/logout") {
    try {
      const body = await parseJsonBody(req);
      const sessionToken = String(body.sessionToken || "").trim();
      const deviceId = String(body.deviceId || "").trim();
      const userId = String(body.userId || "").trim();

      if (!sessionToken && !deviceId && !userId) {
        sendJson(res, 400, {
          success: false,
          message: "Provide sessionToken or device info.",
        });
        return;
      }

      const sessions = loadSessions();
      const filtered = sessions.filter((s) => {
        if (sessionToken && String(s.sessionToken || "") === sessionToken) {
          return false;
        }
        if (
          !sessionToken &&
          deviceId &&
          userId &&
          String(s.deviceId || "") === deviceId &&
          String(s.userId || "") === userId
        ) {
          return false;
        }
        return true;
      });
      saveSessions(filtered);

      const users = loadUsers();
      const matchedIndex = users.findIndex((u) => {
        const sameUser =
          userId &&
          (String(u.userId || "") === userId ||
            String(u.userId || "").toLowerCase() === userId.toLowerCase());
        const sameDevice = deviceId
          ? String(u.activeDeviceId || "") === deviceId
          : false;
        return sameUser || (sameDevice && !userId);
      });
      if (matchedIndex !== -1) {
        users[matchedIndex] = {
          ...users[matchedIndex],
          activeDeviceId: "",
          activeDeviceSeenAt: "",
          loginNonce: "",
        };
        saveUsers(users);
      }

      sendJson(res, 200, {
        success: true,
        message: "Logged out successfully.",
      });
      return;
    } catch (error) {
      sendJson(res, 500, {
        success: false,
        message: error.message || "Failed to logout.",
      });
      return;
    }
  }

  if (req.method === "GET" && req.url === "/api/admin/users") {
    try {
      const users = loadUsers();
      sendJson(res, 200, {
        success: true,
        users,
      });
      return;
    } catch (error) {
      sendJson(res, 500, {
        success: false,
        message: error.message || "Failed to load users.",
      });
      return;
    }
  }

  if (req.method === "GET" && req.url.startsWith("/api/auth/session-check")) {
    try {
      const url = new URL(req.url, `http://${req.headers.host || "localhost"}`);
      const userId = String(url.searchParams.get("userId") || "").trim();
      const loginNonce = String(url.searchParams.get("loginNonce") || "").trim();
      if (!userId || !loginNonce) {
        sendJson(res, 400, {
          success: false,
          message: "userId and loginNonce are required.",
        });
        return;
      }
      const user = findRegisteredUserByIdOrEmail(userId);
      if (!user) {
        sendJson(res, 404, {
          success: false,
          valid: false,
          message: "User not found.",
        });
        return;
      }
      const latestNonce = String(user.loginNonce || "").trim();
      const valid = !!latestNonce && latestNonce === loginNonce;
      sendJson(res, 200, {
        success: true,
        valid,
        message: valid
          ? "Session is valid."
          : "Session mismatch detected. Another login may be active.",
      });
      return;
    } catch (error) {
      sendJson(res, 500, {
        success: false,
        valid: false,
        message: error.message || "Failed to validate session.",
      });
      return;
    }
  }

  if (req.method === "POST" && req.url === "/api/admin/users/update") {
    try {
      const body = await parseJsonBody(req);
      const email = String(body.email || "").trim().toLowerCase();
      const plan = String(body.plan || "").trim();
      const status = String(body.status || "").trim().toLowerCase();

      if (!email || !plan || !status) {
        sendJson(res, 400, {
          success: false,
          message: "Email, plan and status are required.",
        });
        return;
      }

      const allowedPlans = ["Starter", "Basic", "Pro"];
      const allowedStatuses = ["active", "inactive"];
      if (!allowedPlans.includes(plan) || !allowedStatuses.includes(status)) {
        sendJson(res, 400, {
          success: false,
          message: "Invalid plan or status value.",
        });
        return;
      }

      const users = loadUsers();
      const userIndex = users.findIndex((user) => user.email === email);

      if (userIndex === -1) {
        sendJson(res, 404, {
          success: false,
          message: "User not found.",
        });
        return;
      }

      users[userIndex] = {
        ...users[userIndex],
        plan,
        status,
        updatedAt: new Date().toISOString(),
      };
      saveUsers(users);

      sendJson(res, 200, {
        success: true,
        message: "User updated successfully.",
        user: users[userIndex],
      });
      return;
    } catch (error) {
      sendJson(res, 500, {
        success: false,
        message: error.message || "Failed to update user.",
      });
      return;
    }
  }

  if (req.method === "GET" && req.url.startsWith("/api/user/email-credentials")) {
    try {
      const url = new URL(req.url, `http://${req.headers.host || "localhost"}`);
      const userId = String(url.searchParams.get("userId") || "").trim().toLowerCase();
      if (!userId) {
        sendJson(res, 400, {
          success: false,
          message: "userId is required.",
        });
        return;
      }
      if (!findRegisteredUserByIdOrEmail(userId)) {
        sendJson(res, 403, {
          success: false,
          message: "Unknown user.",
        });
        return;
      }
      const all = loadEmailCredentials();
      const credentials = all.filter(
        (row) =>
          row &&
          typeof row === "object" &&
          String(row.userId || "").trim().toLowerCase() === userId,
      );
      sendJson(res, 200, {
        success: true,
        credentials,
      });
      return;
    } catch (error) {
      sendJson(res, 500, {
        success: false,
        message: error.message || "Failed to load email credentials.",
      });
      return;
    }
  }

  if (req.method === "POST" && req.url === "/api/user/email-credentials") {
    try {
      const body = await parseJsonBody(req);
      const userId = String(body.userId || "").trim().toLowerCase();
      const email = String(body.email || "").trim().toLowerCase();
      const password = String(body.password || "");
      const smtpHost = String(body.smtpHost || "").trim();
      const incomingPort = String(body.incomingPort || "").trim();
      const outgoingPort = String(body.outgoingPort || "").trim();

      if (!userId || !email || !smtpHost || !incomingPort || !outgoingPort) {
        sendJson(res, 400, {
          success: false,
          message:
            "userId, email, smtpHost, incomingPort, and outgoingPort are required.",
        });
        return;
      }
      if (!email.includes("@")) {
        sendJson(res, 400, {
          success: false,
          message: "Please enter a valid email address.",
        });
        return;
      }

      const ownerUser = findRegisteredUserByIdOrEmail(userId);
      if (!ownerUser) {
        sendJson(res, 403, {
          success: false,
          message: "Unknown user.",
        });
        return;
      }

      const all = loadEmailCredentials();
      const userCredentials = all.filter(
        (row) =>
          row &&
          String(row.userId || "").trim().toLowerCase() === userId,
      );
      const plan = String(ownerUser.plan || "Starter").trim().toLowerCase();
      if (plan === "starter" && userCredentials.length >= 1) {
        sendJson(res, 403, {
          success: false,
          message: "Starter plan allows only 1 connected email.",
        });
        return;
      }
      const existingCredentialIndex = all.findIndex(
        (row) =>
          row &&
          String(row.userId || "").trim().toLowerCase() === userId &&
          String(row.email || "").trim().toLowerCase() === email,
      );

      const credential = {
        id:
          existingCredentialIndex >= 0
            ? String(all[existingCredentialIndex].id || crypto.randomUUID())
            : crypto.randomUUID(),
        userId,
        email,
        password,
        smtpHost,
        incomingPort,
        outgoingPort,
        status: "pending",
        createdAt: new Date().toISOString(),
      };
      try {
        const portNum = Number(outgoingPort || 465);
        const verifyTransport = nodemailer.createTransport({
          host: smtpHost,
          port: portNum,
          secure: portNum === 465,
          auth: {
            user: email,
            pass: password,
          },
        });
        await verifyTransport.verify();
        credential.status = "verified";
      } catch {
        credential.status = "pending";
      }
      if (existingCredentialIndex >= 0) {
        all[existingCredentialIndex] = {
          ...all[existingCredentialIndex],
          ...credential,
          updatedAt: new Date().toISOString(),
        };
      } else {
        all.push(credential);
      }
      saveEmailCredentials(all);

      sendJson(res, 200, {
        success: true,
        message:
          credential.status === "verified"
            ? existingCredentialIndex >= 0
              ? "Email credentials updated and verified."
              : "Email credentials verified and saved."
            : existingCredentialIndex >= 0
              ? "Email credentials updated but still pending verification."
              : "Email credentials saved as pending verification.",
        credential,
      });
      return;
    } catch (error) {
      sendJson(res, 500, {
        success: false,
        message: error.message || "Failed to save email credentials.",
      });
      return;
    }
  }

  if (req.method === "POST" && req.url === "/api/user/email-credentials/delete") {
    try {
      const body = await parseJsonBody(req);
      const userId = String(body.userId || "").trim().toLowerCase();
      const id = String(body.id || "").trim();

      if (!userId || !id) {
        sendJson(res, 400, {
          success: false,
          message: "userId and id are required.",
        });
        return;
      }

      if (!findRegisteredUserByIdOrEmail(userId)) {
        sendJson(res, 403, {
          success: false,
          message: "Unknown user.",
        });
        return;
      }

      const all = loadEmailCredentials();
      const index = all.findIndex(
        (row) =>
          row &&
          String(row.userId || "").trim().toLowerCase() === userId &&
          String(row.id || "") === id,
      );
      if (index === -1) {
        sendJson(res, 404, {
          success: false,
          message: "Credential not found.",
        });
        return;
      }

      all.splice(index, 1);
      saveEmailCredentials(all);

      sendJson(res, 200, {
        success: true,
        message: "Email credentials removed.",
      });
      return;
    } catch (error) {
      sendJson(res, 500, {
        success: false,
        message: error.message || "Failed to remove email credentials.",
      });
      return;
    }
  }

  if (req.method === "GET" && req.url.startsWith("/api/user/mails")) {
    try {
      const url = new URL(req.url, `http://${req.headers.host || "localhost"}`);
      const userId = String(url.searchParams.get("userId") || "").trim();
      const folder = String(url.searchParams.get("folder") || "")
        .trim()
        .toLowerCase();
      if (!userId) {
        sendJson(res, 400, {
          success: false,
          message: "userId is required.",
        });
        return;
      }
      if (!findRegisteredUserByIdOrEmail(userId.toLowerCase())) {
        sendJson(res, 403, {
          success: false,
          message: "Unknown user.",
        });
        return;
      }
      const allowedFolders = ["inbox", "sent", "drafts", "trash"];
      if (folder && !allowedFolders.includes(folder)) {
        sendJson(res, 400, {
          success: false,
          message: "Invalid folder.",
        });
        return;
      }
      const rows = loadMails().filter((row) => {
        if (!row || typeof row !== "object") return false;
        const sameOwner =
          String(row.userId || "").trim() === userId ||
          String(row.userId || "").trim().toLowerCase() === userId.toLowerCase();
        if (!sameOwner) return false;
        if (!folder) return true;
        return String(row.folder || "").trim().toLowerCase() === folder;
      });
      sendJson(res, 200, {
        success: true,
        mails: rows,
      });
      const inboxRows = rows.filter(
        (mail) => String(mail.folder || "").trim().toLowerCase() === "inbox",
      );
      const sentRows = rows.filter(
        (mail) => String(mail.folder || "").trim().toLowerCase() === "sent",
      );
      logMailRowsToTerminal(`FETCH user=${userId} INBOX`, inboxRows);
      logMailRowsToTerminal(`FETCH user=${userId} SENT`, sentRows);
      return;
    } catch (error) {
      sendJson(res, 500, {
        success: false,
        message: error.message || "Failed to load mails.",
      });
      return;
    }
  }

  if (req.method === "POST" && req.url === "/api/user/mails/sync-inbox") {
    try {
      const body = await parseJsonBody(req);
      const userId = String(body.userId || "").trim();
      const mailboxEmail = String(body.mailboxEmail || "").trim().toLowerCase();
      if (!userId) {
        sendJson(res, 400, {
          success: false,
          message: "userId is required.",
        });
        return;
      }
      if (!findRegisteredUserByIdOrEmail(userId.toLowerCase())) {
        sendJson(res, 403, {
          success: false,
          message: "Unknown user.",
        });
        return;
      }
      const credentials = buildInboxSyncCredentialsForUser(userId, mailboxEmail);
      if (credentials.length === 0) {
        sendJson(res, 404, {
          success: false,
          message: "No mailbox credentials found for this user.",
        });
        return;
      }

      const mails = loadMails();
      let addedTotal = 0;
      for (const credential of credentials) {
        try {
          const added = await syncInboxForCredential({ credential, userId, mails });
          addedTotal += added;
          console.log(
            `[MAILFLOW] IMAP sync mailbox=${credential.email} user=${userId} added=${added}`,
          );
        } catch (error) {
          console.log(
            `[MAILFLOW] IMAP sync failed mailbox=${credential.email} user=${userId}: ${String(
              error.message || error,
            )}`,
          );
        }
      }
      saveMails(mails);
      sendJson(res, 200, {
        success: true,
        message: "Inbox sync completed.",
        added: addedTotal,
      });
      return;
    } catch (error) {
      sendJson(res, 500, {
        success: false,
        message: error.message || "Failed to sync inbox.",
      });
      return;
    }
  }

  if (req.method === "POST" && req.url === "/api/user/mails/send") {
    try {
      const body = await parseJsonBody(req);
      const userId = String(body.userId || "").trim();
      const fromEmail = String(body.fromEmail || "").trim().toLowerCase();
      const to = normalizeRecipientList(body.to);
      const cc = normalizeRecipientList(body.cc);
      const bcc = normalizeRecipientList(body.bcc);
      const toList = parseRecipientAddresses(body.to);
      const ccList = parseRecipientAddresses(body.cc);
      const bccList = parseRecipientAddresses(body.bcc);
      const subject = String(body.subject || "").trim();
      const bodyText = String(body.body || "");
      const incomingThreadId = String(body.threadId || "").trim();

      if (!userId || !fromEmail || !to || !subject) {
        sendJson(res, 400, {
          success: false,
          message: "userId, fromEmail, to, and subject are required.",
        });
        return;
      }
      if (!findRegisteredUserByIdOrEmail(userId.toLowerCase())) {
        sendJson(res, 403, {
          success: false,
          message: "Unknown user.",
        });
        return;
      }

      const ownerAliases = buildOwnerAliases(userId);
      const credentials = loadEmailCredentials();
      const ownedCredentials = credentials.filter(
        (row) => row && matchesOwnerAlias(ownerAliases, row.userId),
      );
      let credential = ownedCredentials.find(
        (row) =>
          String(row.email || "").trim().toLowerCase() === fromEmail,
      );
      let effectiveFromEmail = fromEmail;
      if (!credential && ownedCredentials.length > 0) {
        credential = ownedCredentials[0];
        effectiveFromEmail = String(credential.email || "").trim().toLowerCase();
        console.log(
          `[MAILFLOW] Sender fallback used. requested=${fromEmail} resolved=${effectiveFromEmail} user=${userId}`,
        );
      }
      if (!credential) {
        sendJson(res, 400, {
          success: false,
          message: "No connected SMTP credential found for the selected sender email.",
        });
        return;
      }
      if (!String(credential.password || "").trim()) {
        sendJson(res, 400, {
          success: false,
          message: "Sender email password is missing. Reconnect the email account.",
        });
        return;
      }

      const smtpPortNum = Number(credential.outgoingPort || 465);
      const smtpSecure = smtpPortNum === 465;
      const liveTransporter = nodemailer.createTransport({
        host: String(credential.smtpHost || "").trim(),
        port: smtpPortNum,
        secure: smtpSecure,
        auth: {
          user: effectiveFromEmail,
          pass: String(credential.password || ""),
        },
      });
      await liveTransporter.sendMail({
        from: effectiveFromEmail,
        to,
        cc: cc || undefined,
        bcc: bcc || undefined,
        subject,
        text: bodyText || "(No body)",
      });

      const credentialsForUpdate = loadEmailCredentials();
      const credentialIndex = credentialsForUpdate.findIndex(
        (row) =>
          row &&
          matchesOwnerAlias(ownerAliases, row.userId) &&
          String(row.email || "").trim().toLowerCase() === effectiveFromEmail,
      );
      if (credentialIndex !== -1) {
        credentialsForUpdate[credentialIndex] = {
          ...credentialsForUpdate[credentialIndex],
          status: "verified",
          verifiedAt: new Date().toISOString(),
        };
        saveEmailCredentials(credentialsForUpdate);
      }

      const mails = loadMails();
      const nowIso = new Date().toISOString();
      const fallbackThreadId = normalizeSubjectForThread(subject) || crypto.randomUUID();
      const threadId = incomingThreadId || fallbackThreadId;
      const sentMail = {
        id: crypto.randomUUID(),
        userId,
        threadId,
        from: {
          name: "Me",
          email: effectiveFromEmail,
        },
        cc,
        bcc,
        subject,
        preview: bodyText.slice(0, 140) || "(No body)",
        body: bodyText,
        timestamp: nowIso,
        read: true,
        starred: false,
        folder: "sent",
      };
      mails.unshift(sentMail);

      const recipientUserIds = findRecipientUserIds([...toList, ...ccList, ...bccList]);
      const senderNameGuess = effectiveFromEmail.includes("@")
        ? effectiveFromEmail.split("@")[0]
        : "Sender";
      const inboxCopies = recipientUserIds.map((recipientUserId) => ({
        id: crypto.randomUUID(),
        userId: recipientUserId,
        threadId,
        from: {
          name: senderNameGuess,
          email: effectiveFromEmail,
        },
        to,
        cc,
        bcc,
        subject,
        preview: bodyText.slice(0, 140) || "(No body)",
        body: bodyText,
        timestamp: nowIso,
        read: false,
        starred: false,
        folder: "inbox",
      }));
      if (inboxCopies.length > 0) {
        mails.unshift(...inboxCopies);
      }

      saveMails(mails);
      logMailRowsToTerminal(`SEND user=${userId}`, [sentMail]);
      if (inboxCopies.length > 0) {
        logMailRowsToTerminal(`DELIVERED TO INBOX count=${inboxCopies.length}`, inboxCopies);
      } else {
        console.log("[MAILFLOW] DELIVERED TO INBOX: no local recipients matched");
      }

      sendJson(res, 200, {
        success: true,
        message: "Email sent successfully.",
        mail: sentMail,
      });
      return;
    } catch (error) {
      sendJson(res, 500, {
        success: false,
        message: error.message || "Failed to send mail.",
      });
      return;
    }
  }

  if (req.method === "POST" && req.url === "/api/user/mails/draft") {
    try {
      const body = await parseJsonBody(req);
      const userId = String(body.userId || "").trim();
      const fromEmail = String(body.fromEmail || "").trim().toLowerCase();
      const to = normalizeRecipientList(body.to);
      const cc = normalizeRecipientList(body.cc);
      const bcc = normalizeRecipientList(body.bcc);
      const subject = String(body.subject || "").trim();
      const bodyText = String(body.body || "");

      if (!userId || !fromEmail) {
        sendJson(res, 400, {
          success: false,
          message: "userId and fromEmail are required.",
        });
        return;
      }
      if (!findRegisteredUserByIdOrEmail(userId.toLowerCase())) {
        sendJson(res, 403, {
          success: false,
          message: "Unknown user.",
        });
        return;
      }
      if (!to && !cc && !bcc && !subject && !bodyText.trim()) {
        sendJson(res, 400, {
          success: false,
          message: "Draft content is empty.",
        });
        return;
      }

      const mails = loadMails();
      const nowIso = new Date().toISOString();
      const draftMail = {
        id: crypto.randomUUID(),
        userId,
        threadId: normalizeSubjectForThread(subject) || crypto.randomUUID(),
        from: {
          name: "Me",
          email: fromEmail,
        },
        to,
        cc,
        bcc,
        subject: subject || "(No subject)",
        preview: bodyText.slice(0, 140) || "(No body)",
        body: bodyText,
        timestamp: nowIso,
        read: true,
        starred: false,
        folder: "drafts",
      };
      mails.unshift(draftMail);
      saveMails(mails);

      sendJson(res, 200, {
        success: true,
        message: "Draft saved.",
        mail: draftMail,
      });
      return;
    } catch (error) {
      sendJson(res, 500, {
        success: false,
        message: error.message || "Failed to save draft.",
      });
      return;
    }
  }

  if (req.method === "POST" && req.url === "/api/user/mails/bulk-action") {
    try {
      const body = await parseJsonBody(req);
      const userId = String(body.userId || "").trim();
      const action = String(body.action || "").trim().toLowerCase();
      const ids = Array.isArray(body.ids)
        ? body.ids.map((id) => String(id || "").trim()).filter(Boolean)
        : [];

      if (!userId || ids.length === 0 || !action) {
        sendJson(res, 400, {
          success: false,
          message: "userId, action, and ids are required.",
        });
        return;
      }
      if (!findRegisteredUserByIdOrEmail(userId.toLowerCase())) {
        sendJson(res, 403, {
          success: false,
          message: "Unknown user.",
        });
        return;
      }
      if (!["trash", "restore", "delete"].includes(action)) {
        sendJson(res, 400, {
          success: false,
          message: "Invalid action.",
        });
        return;
      }

      const idSet = new Set(ids);
      const mails = loadMails();
      let affected = 0;

      if (action === "delete") {
        const kept = [];
        for (const mail of mails) {
          const sameOwner =
            String(mail.userId || "").trim() === userId ||
            String(mail.userId || "").trim().toLowerCase() === userId.toLowerCase();
          const isTarget = sameOwner && idSet.has(String(mail.id || ""));
          const isTrash = String(mail.folder || "").trim().toLowerCase() === "trash";
          if (isTarget && isTrash) {
            affected += 1;
            continue;
          }
          kept.push(mail);
        }
        saveMails(kept);
      } else {
        for (let i = 0; i < mails.length; i += 1) {
          const mail = mails[i];
          const sameOwner =
            String(mail.userId || "").trim() === userId ||
            String(mail.userId || "").trim().toLowerCase() === userId.toLowerCase();
          if (!sameOwner || !idSet.has(String(mail.id || ""))) {
            continue;
          }
          if (action === "trash") {
            mails[i] = {
              ...mail,
              previousFolder: String(mail.folder || "").trim().toLowerCase() || "inbox",
              folder: "trash",
            };
            affected += 1;
            continue;
          }
          if (action === "restore") {
            const previousFolder = String(mail.previousFolder || "")
              .trim()
              .toLowerCase();
            const targetFolder = ["inbox", "sent", "drafts"].includes(previousFolder)
              ? previousFolder
              : "inbox";
            mails[i] = {
              ...mail,
              folder: targetFolder,
              previousFolder: "",
            };
            affected += 1;
          }
        }
        saveMails(mails);
      }

      sendJson(res, 200, {
        success: true,
        message: "Mail action completed.",
        affected,
      });
      return;
    } catch (error) {
      sendJson(res, 500, {
        success: false,
        message: error.message || "Failed to process mail action.",
      });
      return;
    }
  }

  if (req.method === "POST" && req.url === "/api/user/mails/star") {
    try {
      const body = await parseJsonBody(req);
      const userId = String(body.userId || "").trim();
      const id = String(body.id || "").trim();
      const starred = typeof body.starred === "boolean" ? body.starred : null;

      if (!userId || !id || starred === null) {
        sendJson(res, 400, {
          success: false,
          message: "userId, id, and starred are required.",
        });
        return;
      }
      if (!findRegisteredUserByIdOrEmail(userId.toLowerCase())) {
        sendJson(res, 403, {
          success: false,
          message: "Unknown user.",
        });
        return;
      }

      const mails = loadMails();
      const index = mails.findIndex((mail) => {
        const sameOwner =
          String(mail.userId || "").trim() === userId ||
          String(mail.userId || "").trim().toLowerCase() === userId.toLowerCase();
        return sameOwner && String(mail.id || "") === id;
      });
      if (index === -1) {
        sendJson(res, 404, {
          success: false,
          message: "Mail not found.",
        });
        return;
      }
      mails[index] = {
        ...mails[index],
        starred,
      };
      saveMails(mails);
      sendJson(res, 200, {
        success: true,
        message: "Star status updated.",
        mail: mails[index],
      });
      return;
    } catch (error) {
      sendJson(res, 500, {
        success: false,
        message: error.message || "Failed to update star status.",
      });
      return;
    }
  }

  if (req.method === "GET" && req.url === "/health") {
    sendJson(res, 200, { status: "ok" });
    return;
  }

  sendJson(res, 404, {
    success: false,
    message: "Route not found",
    method: req.method,
    path: req.url,
  });
});

server.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
  runGlobalInboxSync().catch(() => {});
  setInterval(() => {
    runGlobalInboxSync().catch(() => {});
  }, 60 * 1000);
});
