import { LessonFrame } from "../../components/LessonFrame";
import { HeightNotes } from "../../components/viz/HeightNotes";
import { PersonRows } from "../../components/viz/people";
import { mergeSteps } from "../../lib/height-steps";

export default function Animation() {
  return (
    <>
      <p>8人を身長の低い順に並べます。列を半分に分け、それぞれ並べてから、先頭同士だけを比べて新しい列へつなぎます。数えるのは比較回数（2人の大小を見た回数）です。</p>
      <LessonFrame notes={mergeSteps.map((step) => step.note)}>
        {(step) => {
          const current = mergeSteps[step]!;
          return (
            <section className="block">
              <div className="diagram-scroll">
                <PersonRows rows={current.rows} />
              </div>
              {current.cmp ? <p className="note">比べているペア: {current.cmp}</p> : null}
            </section>
          );
        }}
      </LessonFrame>
      <HeightNotes />
    </>
  );
}
