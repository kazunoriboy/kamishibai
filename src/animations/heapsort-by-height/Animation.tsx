import { LessonFrame } from "../../components/LessonFrame";
import { HeightNotes } from "../../components/viz/HeightNotes";
import { PersonHeap } from "../../components/viz/people";
import { heapSteps } from "../../lib/height-steps";

export default function Animation() {
  return (
    <>
      <p>7人を、てっぺんが一番背の高い山（ヒープ）にします。てっぺんの人を1人ずつ確定し、山を直すのを繰り返します。選択ソートと同じく一番高い人を確定しますが、次の一番の探し方が違います。</p>
      <LessonFrame notes={heapSteps.map((step) => step.note)}>
        {(step) => {
          const current = heapSteps[step]!;
          return (
            <section className="block">
              <div className="diagram-scroll">
                <PersonHeap people={current.a} highlight={current.highlight} heapN={current.heapN} />
              </div>
            </section>
          );
        }}
      </LessonFrame>
      <HeightNotes />
    </>
  );
}
