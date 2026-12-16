import React from "react";
import { Composition, staticFile } from "remotion";
import { Reel } from "./Reel";
import eps from "./eps.json";
export const Root: React.FC = () => (
  <>
    {(eps as string[]).map((ep) => (
      <Composition key={ep} id={ep.toUpperCase()} component={Reel as any} fps={30} width={1080} height={1920} durationInFrames={1}
        defaultProps={{ ep, data: null }}
        calculateMetadata={async ({ props }) => {
          const data = await fetch(staticFile(`${ep}/data.json`)).then((r) => r.json());
          return { durationInFrames: Math.ceil(data.total * 30), props: { ...props, data } };
        }} />
    ))}
  </>
);
