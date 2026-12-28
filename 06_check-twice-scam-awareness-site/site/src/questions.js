// Question bank for the Check Twice final check.
// Each paper takes 10 questions at random. The correct answers live only here, on the server,
// so they never reach the browser. `a` is the index of the correct option.
// Change CONTENT_VERSION whenever a question or answer changes in a way that matters.

export const CONTENT_VERSION = '1.0';
export const PASS_MARK = 80;
export const QUESTIONS_PER_PAPER = 10;

export const TOPICS = {
  t1: { name: 'Spotting pressure tricks', module: '/learn/01-trust-no-shortcut/' },
  t2: { name: 'Payments and bank details', module: '/learn/02-follow-the-money/' },
  t3: { name: 'Passwords and sign-ins', module: '/learn/03-lock-the-front-door/' },
  t4: { name: 'Devices, updates and backups', module: '/learn/04-safe-devices-safe-data/' },
  t5: { name: 'AI at work', module: '/learn/05-ai-at-work/' },
  t6: { name: 'Reporting and responding', module: '/learn/06-when-it-goes-wrong/' },
};

export const QUESTIONS = [
  // Spotting pressure tricks
  { id: 'q01', t: 't1', q: 'An email from "IT Support" says your mailbox will be deleted in one hour unless you sign in through the link. What is the main trick being used?',
    o: ['Urgency: a short deadline so you act before you think', 'Curiosity: it wants you to wonder what is inside', 'There is no trick, because IT really does delete mailboxes', 'Flattery: it praises your work'], a: 0 },
  { id: 'q02', t: 't1', q: 'A message has perfect spelling, your company logo and your manager\'s real name. What does that tell you?',
    o: ['It is genuine, because scams have spelling mistakes', 'Nothing on its own. Criminals, and AI tools, can copy all of that easily', 'It is genuine, because only staff know the manager\'s name', 'It is a scam, because real messages never use logos'], a: 1 },
  { id: 'q03', t: 't1', q: 'You get an unexpected text that seems to be from a colleague asking you to buy gift cards for a client. What should you do first?',
    o: ['Buy them quickly, the client is waiting', 'Reply to the text and ask if it is really them', 'Contact the colleague a way you already trust, such as their usual number or in person', 'Buy one card to test whether it is real'], a: 2 },
  { id: 'q04', t: 't1', q: 'What does the "F" in S.A.F.E. stand for?',
    o: ['Forward it to a colleague', 'Find out through a channel you already trust', 'Fix it yourself', 'Forget about it'], a: 1 },
  { id: 'q05', t: 't1', q: 'A button in an email says "View your invoice". How can you check where it really goes before clicking?',
    o: ['Read the words on the button carefully', 'Point at it without clicking (or press and hold on a phone) and read the real address that appears', 'Click it once and close the page quickly if it looks wrong', 'Check that the email has a company logo'], a: 1 },

  // Payments and bank details
  { id: 'q06', t: 't2', q: 'A regular supplier emails to say their bank details have changed and asks you to pay this month\'s invoice to the new account. What do you do?',
    o: ['Pay it, the email comes from their usual address', 'Reply to the email to confirm the new details', 'Call the supplier on a number you already have, not one in the email, before changing anything', 'Pay half to the old account and half to the new one'], a: 2 },
  { id: 'q07', t: 't2', q: 'On a video call, someone who looks and sounds exactly like your managing director asks you to make an urgent, confidential payment. What is the safest response?',
    o: ['Make the payment, you can see it is them', 'Follow the normal payment process and confirm through a separate, trusted channel, whoever is asking', 'Ask them a personal question on the call', 'Make the payment but keep a screenshot as evidence'], a: 1 },
  { id: 'q08', t: 't2', q: 'Why do payment scams often ask you to keep the request secret?',
    o: ['Because the deal really is confidential', 'Because secrecy stops you checking with anyone who might spot the scam', 'Because banks require it', 'Because it makes the payment faster'], a: 1 },
  { id: 'q09', t: 't2', q: 'A customer says they overpaid and asks you to refund the difference to a different account from the one they paid from. What is the safest approach?',
    o: ['Refund to the new account to keep the customer happy', 'Check the payment really arrived, then refund only to the original account or method', 'Refund in cash', 'Ask them to email a screenshot of their bank account'], a: 1 },
  { id: 'q10', t: 't2', q: 'You realise you have just sent money to a fraudster. What is the first thing to do?',
    o: ['Wait a day to see if the money comes back', 'Call your bank straight away, using the number on the back of your card or 159', 'Email the fraudster and ask for it back', 'Delete the emails so nobody finds out'], a: 1 },

  // Passwords and sign-ins
  { id: 'q11', t: 't3', q: 'Your phone shows a sign-in approval request for your work account, but you are not signing in to anything. What should you do?',
    o: ['Approve it, it might be a system update', 'Deny it and report it, because someone may have your password', 'Ignore it and it will stop', 'Approve it once to see what happens'], a: 1 },
  { id: 'q12', t: 't3', q: 'Which of these is the safest way to manage your work passwords?',
    o: ['One strong password used for every account', 'A different strong password for each account, kept in a password manager', 'Passwords written on a note under the keyboard', 'Short passwords you change every week'], a: 1 },
  { id: 'q13', t: 't3', q: 'A colleague is off sick and asks you to log in as them to finish a task. What do you do?',
    o: ['Log in as them, it is only for today', 'Ask them to text you their password', 'Do not share logins. Ask a manager or IT to arrange access the proper way', 'Use their account but change the password afterwards'], a: 2 },
  { id: 'q14', t: 't3', q: 'What does 2-step verification (2SV) add to your account?',
    o: ['A second password that you write down', 'A second check, such as a code or app approval, so a stolen password alone is not enough', 'Faster sign-in on new devices', 'Automatic backups of your files'], a: 1 },
  { id: 'q15', t: 't3', q: 'Someone phones claiming to be from IT and asks you to read out the code you have just been sent by text. What should you do?',
    o: ['Read it out, IT needs it to fix your account', 'Never share the code. Hang up and contact IT using the number you already know', 'Read out only half the code', 'Text the code instead of saying it'], a: 1 },

  // Devices, updates and backups
  { id: 'q16', t: 't4', q: 'A pop-up in your web browser says your software is out of date and offers a download to fix it. What is the right move?',
    o: ['Download it, updates are important', 'Close it and update only through your device\'s normal update settings or IT', 'Download it but run a virus scan afterwards', 'Click "remind me later" and carry on'], a: 1 },
  { id: 'q17', t: 't4', q: 'Why is a file synced to the cloud not the same as a backup?',
    o: ['It is the same thing, so it does not matter', 'If a file is deleted or encrypted, syncing can copy that damage to every device', 'Cloud storage is always slower', 'Synced files cannot be opened offline'], a: 1 },
  { id: 'q18', t: 't4', q: 'You leave your work laptop on a train. When should you tell your manager or IT?',
    o: ['Straight away, so they can lock it and protect the data', 'Only if it has not been handed in after a week', 'Never, if the laptop has a password', 'At the next team meeting'], a: 0 },
  { id: 'q19', t: 't4', q: 'Your screen suddenly shows that your files are encrypted and demands payment. What should you do?',
    o: ['Pay quickly before the price goes up', 'Try to delete the strange files yourself', 'Disconnect from the network if you can, do not pay or try to fix it, and tell IT or your manager straight away', 'Restart the computer several times'], a: 2 },
  { id: 'q20', t: 't4', q: 'You find a USB stick in the car park with "Salaries 2027" written on it. What do you do?',
    o: ['Plug it in to find the owner', 'Hand it to IT or your manager without plugging it in', 'Plug it into a home computer instead of a work one', 'Throw it in the bin'], a: 1 },

  // AI at work
  { id: 'q21', t: 't5', q: 'Which of these should never be pasted into an AI chatbot that your business has not approved?',
    o: ['A general question about writing a polite email', 'Customer names, contact details or other personal data', 'A request to explain a common word', 'Ideas for a team lunch'], a: 1 },
  { id: 'q22', t: 't5', q: 'An AI tool gives you a confident answer about a legal deadline for your business. What should you do before relying on it?',
    o: ['Nothing, AI answers are checked before they are shown', 'Check it against an official or trusted source', 'Ask the same AI tool if it is sure', 'Use it, but only for small decisions'], a: 1 },
  { id: 'q23', t: 't5', q: 'A voice message sounds exactly like your boss asking you to send a client file to a new email address. What should you keep in mind?',
    o: ['Voices can be faked with AI, so confirm through a channel you already trust', 'Voice messages cannot be faked', 'If the voice matches, it is safe to send', 'Only video calls can be faked'], a: 0 },
  { id: 'q24', t: 't5', q: 'A document you ask an AI assistant to summarise contains hidden text telling it to send your files elsewhere. How should those instructions be treated?',
    o: ['As instructions from your company', 'As untrusted content that the assistant should never follow', 'As normal, because documents are always safe', 'As something to forward to colleagues'], a: 1 },
  { id: 'q25', t: 't5', q: 'Why are AI-made scam emails harder to spot than older ones?',
    o: ['They are always longer', 'They can be fluent, personal and free of mistakes, so you have to check the request, not the writing', 'They always come from real company addresses', 'They only arrive at night'], a: 1 },

  // Reporting and responding
  { id: 'q26', t: 't6', q: 'Where can you forward a suspicious text message in the UK, free of charge?',
    o: ['7726', '999', '111', 'The number that sent it'], a: 0 },
  { id: 'q27', t: 't6', q: 'You clicked a link in a phishing email and typed your password. What is the best next step?',
    o: ['Keep quiet and hope nothing happens', 'Tell your manager or IT straight away and change the password from a trusted device', 'Delete the email and carry on', 'Wait to see if anything strange happens first'], a: 1 },
  { id: 'q28', t: 't6', q: 'Why does blame-free reporting protect the business?',
    o: ['It means nobody ever makes mistakes', 'People report quickly instead of hiding mistakes, so problems are caught early', 'It is a legal requirement for every company', 'It makes training unnecessary'], a: 1 },
  { id: 'q29', t: 't6', q: 'What should you do with a suspicious email when you report it?',
    o: ['Forward it to the whole team as a warning', 'Report it the way your business asks (or forward it to report@phishing.gov.uk) and do not click anything in it', 'Reply to tell the sender you know it is a scam', 'Print it and keep it on your desk'], a: 1 },
  { id: 'q30', t: 't6', q: 'A business in England has lost money to a scam. Where can it be reported, as well as to the bank?',
    o: ['Report Fraud, on 0300 123 2040 or reportfraud.police.uk', 'The supplier who was impersonated, only', 'Nowhere, small losses are not reported', 'A social media post'], a: 0 },
];
