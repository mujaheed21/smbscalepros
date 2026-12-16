export const metadata = { title: 'Privacy notice' };
export default function Privacy() {
  return <main className="shell notice-page">
    <a href="/#contact">Back to the enquiry form</a>
    <h1>Privacy notice</h1>
    <h2>What we receive</h2>
    <p>When you send an enquiry, Borough Growth receives your name, work email, business, market, service interest, optional website, message, and the time you submitted it. Please don’t include passwords, payment details, or other sensitive information.</p>
    <h2>How we use it</h2>
    <p>We use these details to review your enquiry and reply. We store enquiries in a restricted team inbox. A short-lived, hashed network identifier helps limit abusive submissions; it isn’t shown in the inbox.</p>
    <h2>Questions or deletion requests</h2>
    <p>Use the <a href="/#contact">enquiry form</a> or reply to an email from us if you want to ask about or request deletion of your information.</p>
  </main>;
}
