import Page from "../../components/Page";
import Rows from "../../components/Rows";

export const metadata = { title: "Coaches | X GYM" };

const ITEMS = [['Ahmed Raza', 'Barbell technique and powerlifting preparation.', 'Strength'], ['Sana Khalid', 'Fat loss programs and group conditioning.', 'Conditioning'], ['Bilal Hussain', 'First-time lifters and safe progress.', 'Beginners'], ['Hira Malik', 'Mobility, posture and return to training.', 'Recovery']];

export default function Coaches() {
  return (
    <Page title="Coaches" intro="Coaches who fix your form and keep you on plan.">
      <Rows items={ITEMS} cta="Book a session" href="/visit" />
    </Page>
  );
}
