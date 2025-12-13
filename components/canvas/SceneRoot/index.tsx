"use client";

import dynamic from "next/dynamic";

export type SceneRootProps = {
  className?: string;
};

const SceneRootCanvas = dynamic(() => import("./sceneRootCanvas"), {
  ssr: false,
  loading: () => null,
});

export default function SceneRoot(props: SceneRootProps) {
  return <SceneRootCanvas {...props} />;
}
