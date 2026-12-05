export const metadata = { title: "Privacy policy | ComposeUI" };

export default function Page() {
  return (
    <>
      <h1>Privacy policy</h1>
      <p className="mt-2 text-sm">Effective December 5, 2026</p>
      <h2>When you browse</h2>
      <p>Your browser sends connection details, including your IP address, to the services that deliver this site. We use IP addresses temporarily to limit repeated sponsor uploads and checkout attempts. Theme choices and component workbench settings are saved in local storage on your device. You can clear them through your browser’s site-data settings.</p>
      <h2>Visitor counts</h2>
      <p>To show the live visitor counter, we set a first-party cookie holding a random ID. We store only a one-way hash of that ID with the time it was last active, plus aggregate totals of visitors and page views. We do not store your IP address, browser details or the pages you view against that ID. Daily deduplication records are deleted after 90 days. Clearing your cookies resets the ID.</p>
      <h2>What becomes public</h2>
      <p>When you sponsor ComposeUI, we use your brand name, website, tagline, logo and optional X handle to publish the listing and prepare the shoutout. Uploaded logos have shareable URLs, including before a purchase completes. Only upload material you intend others to see. We use your contact email to handle the order and support requests. The public listing omits that email.</p>
      <h2>Checkout and payment records</h2>
      <p>We send your brand name and contact email to Dodo Payments to open checkout. Dodo collects payment and billing details on its hosted checkout as merchant of record. We receive transaction references, amounts, currency and payment or refund status. ComposeUI does not receive your full card number. <a href="https://dodopayments.com/privacy-policy.html">Read Dodo’s privacy policy</a>.</p>
      <h2>Storage and sharing</h2>
      <p>We store sponsor and order records in MongoDB and store uploaded logos separately. Hosting and storage providers help deliver those services. We keep listing information while providing the placement and retain transaction and support records as needed for refunds, disputes and legal obligations. If you open the scheduling widget, Cal.com receives the information needed to show availability and arrange your booking.</p>
      <h2>Your choices</h2>
      <p>Email us to request a copy, correction or deletion of your information, or to remove a public listing. Include the listing URL or order reference so we can find it. We may verify your connection to the record and retain information required by law. Depending on where you live, you may also have a right to object to processing or complain to your local privacy authority.</p>
    </>
  );
}
