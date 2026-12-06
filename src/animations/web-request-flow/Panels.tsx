import { memo } from "react";
import { Callout, Section, Table } from "../../components/ui";
import { CHEAT_ROWS, DEVICE_ROWS, LAYERS, RELAY_NOTE, STEPS, TLS_NOTE } from "./data";

export const StepDetails = memo(function StepDetails({ step, packetIndex }: { step: number; packetIndex: number }) {
  const current = STEPS[step];
  if (!current) return null;
  const flow = packetIndex >= 0 && packetIndex < current.flows.length ? current.flows[packetIndex] : undefined;
  const fieldRows: string[][] = (flow ? flow.fields : current.fields).map((field) => [field[0], field[1]]);
  if (flow) fieldRows.unshift(["パケット", flow.label]);

  return (
    <div className="state-grid">
      <Section heading="動いている層">
        <div className="layers">
          {LAYERS.map((layer) => {
            const text = current.layers[layer.k];
            const on = text !== undefined;
            return (
              <div key={layer.k} className={on ? "layer on" : "layer"}>
                <span className="layer-flag">{on ? "対象" : "対象外"}</span>
                <span className="layer-k">{layer.k}</span>
                <span className="layer-name">{layer.name}</span>
                <span className="layer-text">{on ? text : layer.ex}</span>
              </div>
            );
          })}
        </div>
      </Section>
      <Section heading="いまのパケットの主なヘッダ">
        <Table columns={["項目", "内容"]} rows={fieldRows} />
      </Section>
      <Section heading="各機器が見るところ">
        <Table columns={["機器", "見るもの・やること"]} rows={current.sees.map((row) => [row[0], row[1]])} />
      </Section>
      <Section heading="セキュリティのポイント">
        <Callout lead={`手順${step + 1}：${current.title}`}>{current.exam}</Callout>
      </Section>
    </div>
  );
});

export const Reference = memo(function Reference() {
  return (
    <div className="stack">
      <Section heading="登場する機器と動作する層">
        <Table columns={["機器", "動作する層", "見る情報", "役割"]} rows={DEVICE_ROWS} wide />
        <Callout lead="中継機器が見る範囲">{RELAY_NOTE}</Callout>
      </Section>
      <Section heading="各層の機器とプロトコル早見表">
        <Table columns={["層", "データの単位", "アドレス", "代表機器", "代表プロトコル", "代表的な攻撃と対策"]} rows={CHEAT_ROWS} wide />
        <p className="note">{TLS_NOTE}</p>
      </Section>
    </div>
  );
});
