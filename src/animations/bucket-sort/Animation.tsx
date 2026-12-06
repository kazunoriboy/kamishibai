import { SortLesson } from "../../components/viz/SortLesson";
import { sortSnaps } from "../../lib/sort-snaps";

const snaps = sortSnaps("bucket");

export default function Animation() {
  return <SortLesson kind="bucket" snaps={snaps} />;
}
