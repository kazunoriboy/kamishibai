import type { ComponentType } from "react";

type AnimationModule = { default: ComponentType };

const modules = import.meta.glob<AnimationModule>("../animations/*/Animation.tsx", { eager: true });

function componentFor(slug: string): ComponentType {
  const entry = Object.entries(modules).find(([path]) => new RegExp(`(?:^|/)${slug}/Animation\\.tsx$`).test(path));
  if (!entry) {
    throw new Error(`Animation.tsx が見つかりません: ${slug}`);
  }
  return entry[1].default;
}

export default function AnimationHost({ slug }: { slug: string }) {
  const Animation = componentFor(slug);
  return <Animation />;
}
