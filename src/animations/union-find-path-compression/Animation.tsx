import { LessonFrame } from "../../components/LessonFrame";
import { ParentForest } from "../../components/viz/forest";
import { PATH_STEPS } from "../../lib/union-find";

export default function Animation() {
  return (
    <>
      <p>root(x) で根まで登ったついでに、通った頂点を全部根に直接つなぎ直す、というのが経路圧縮です。1回目は遠回りでも、2回目からは一瞬で根に着きます。</p>
      <ul className="legend-list">
        <li><i className="chip-swatch is-cmp" /> 今回たどった頂点</li>
        <li><i className="chip-swatch" /> その他の頂点</li>
      </ul>
      <LessonFrame notes={PATH_STEPS.map((step) => `${step.op}。${step.note}`)}>
        {(index) => {
          const step = PATH_STEPS[index]!;
          return (
            <section className="block">
              <h2>
                ステップ {index} / {PATH_STEPS.length - 1}：{step.op}
              </h2>
              <div className="diagram-scroll">
                <ParentForest par={step.par} visit={step.visit} gap={0} />
              </div>
            </section>
          );
        }}
      </LessonFrame>
      <section className="block">
        <h2>コードとの対応</h2>
        <p>根を返す関数 root(x) は「x が根なら x を返す。そうでなければ par[x] = root(par[x]) として、その値を返す」という形です。再帰で根まで登り、戻るときに par[x] に根を書き込むので、通った頂点が全部根の直下に移ります。</p>
      </section>
      <aside className="callout">
        <p className="callout-lead">ポイント</p>
        <p>経路圧縮は、根を探すついでに近道を作っておく工夫です。union by size と組み合わせると、1回あたりの計算量は、ならすとほぼ定数（O(α(N))）になります。</p>
      </aside>
    </>
  );
}
