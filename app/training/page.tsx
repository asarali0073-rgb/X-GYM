import Page from "../../components/Page";
import Rows from "../../components/Rows";

export const metadata = { title: "Training | X GYM" };

const ITEMS = [['Strength', 'Squat, bench and deadlift with a plan that adds weight week by week.', '3 days a week'], ['Conditioning', 'Intervals on rowers, bikes and sleds to build your engine.', '45 minute classes'], ['Beginner start', 'Learn the main lifts safely with a coach beside you.', '4 week course'], ['Personal training', 'One coach, your goal, your schedule.', 'By appointment']];

export default function Training() {
  return (
    <Page title="Training" intro="Pick the way you like to train. Every program starts with a movement check.">
      <Rows items={ITEMS} cta="Meet the coaches" href="/coaches" />
    </Page>
  );
}
