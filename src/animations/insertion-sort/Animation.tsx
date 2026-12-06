import { SortLesson } from "../../components/viz/SortLesson";
import { sortSnaps } from "../../lib/sort-snaps";

const snaps = sortSnaps("insertion");

export default function Animation() {
  return <SortLesson kind="insertion" snaps={snaps} />;
}
