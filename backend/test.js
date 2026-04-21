const Imap = require('node-imap');
const { simpleParser } = require('mailparser');

const imapConfig = {
  user: 'admin@nexgenai.asia',
  password: '[qjVkSeO=K}wOTXM', // Replace with your actual password
  host: 'mail.nexgenai.asia',
  port: 993,
  tls: true,
  tlsOptions: { rejectUnauthorized: false } // Useful if using self-signed certificates
};

const imap = new Imap(imapConfig);

function openInbox(cb) {
  imap.openBox('INBOX', true, cb);
}

imap.once('ready', () => {
  openInbox((err, box) => {
    if (err) throw err;

    console.log('--- Waiting for new emails ---');

    // Fetch the most recent email to start
    const f = imap.seq.fetch(box.messages.total + ':*', { bodies: '' });

    f.on('message', (msg, seqno) => {
      msg.on('body', (stream, info) => {
        simpleParser(stream, (err, parsed) => {
          if (err) console.error(err);
          
          console.log('\n==========================================');
          console.log(`From:    ${parsed.from.text}`);
          console.log(`Subject: ${parsed.subject}`);
          console.log(`Date:    ${parsed.date}`);
          console.log('------------------------------------------');
          console.log(`Body:    ${parsed.text}`);
          console.log('==========================================\n');
        });
      });
    });
  });
});

imap.once('error', (err) => {
  console.log('IMAP Error:', err);
});

imap.once('end', () => {
  console.log('Connection ended');
});

imap.connect();