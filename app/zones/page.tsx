import Page from "../../components/Page";
import Rows from "../../components/Rows";

export const metadata = { title: "Zones | X GYM" };

const ITEMS = [['Strength Zone', 'Squat racks, platforms and barbells with a coach on the floor.', 'Racks and platforms'], ['Cardio Deck', 'Treadmills, rowers and bikes along the main aisle.', 'Endurance'], ['Free Weights', 'Dumbbells, benches and cable stations.', 'Muscle building'], ['Recovery Corner', 'Mats, foam rollers and space to stretch.', 'Mobility']];

export default function Zones() {
  return (
    <Page title="Zones" intro="Four areas, each set up for one kind of work.">
      <Rows items={ITEMS} cta="Book a free tour" href="/visit" />
    </Page>
  );
}
