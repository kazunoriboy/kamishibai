import { SortLesson } from "../../components/viz/SortLesson";
import { sortSnaps } from "../../lib/sort-snaps";

const snaps = sortSnaps("merge");

export default function Animation() {
  return <SortLesson kind="merge" snaps={snaps} />;
}
