import { SortLesson } from "../../components/viz/SortLesson";
import { sortSnaps } from "../../lib/sort-snaps";

const snaps = sortSnaps("heap");

export default function Animation() {
  return <SortLesson kind="heap" snaps={snaps} />;
}
