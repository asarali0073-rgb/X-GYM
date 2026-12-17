import Page from "../../components/Page";
import VisitForm from "../../components/VisitForm";

export const metadata = { title: "Visit | X GYM" };

export default function Visit() {
  return (
    <Page title="Visit" intro="Come see the floor. Your first session is free.">
      <div className="visit">
        <div>
          <h2 id="opening-hours">Opening hours</h2>
          <p>Monday to Saturday: 6 am to 11 pm<br />Sunday: 8 am to 2 pm</p>
          <h2 id="address">Address</h2>
          <p>Your gym address here</p>
        </div>
        <div id="book-a-visit"><VisitForm /></div>
      </div>
    </Page>
  );
}
