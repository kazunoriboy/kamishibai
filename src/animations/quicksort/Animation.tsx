import { SortLesson } from "../../components/viz/SortLesson";
import { sortSnaps } from "../../lib/sort-snaps";

const snaps = sortSnaps("quick");

export default function Animation() {
  return <SortLesson kind="quick" snaps={snaps} />;
}
