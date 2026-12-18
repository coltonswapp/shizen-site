const pushEasing = "cubic-bezier(.22,.72,.25,1)";

/** Push the new screen over the dialogue, with the outgoing screen moving at a slower rate. */
export function animateBreakdown(
  panel: HTMLElement,
  outgoing: HTMLElement[],
  opening: boolean,
  previous: Animation[] = [],
) {
  const elements = [panel, ...outgoing];
  const keyframes = elements.map((element, index) => {
    const panelFrame = index === 0;
    if (opening) {
      return panelFrame
        ? [{ transform: "translateX(100%)" }, { transform: "translateX(0)" }]
        : [{ transform: "translateX(0)", opacity: 1 }, { transform: "translateX(-24%)", opacity: 0 }];
    }
    const current = getComputedStyle(element);
    return [
      { transform: current.transform, opacity: current.opacity },
      { transform: panelFrame ? "translateX(100%)" : "translateX(0)", opacity: 1 },
    ];
  });
  previous.forEach(animation => animation.cancel());
  return elements.map((element, index) => element.animate(keyframes[index], {
    duration: opening ? 340 : 290,
    easing: pushEasing,
    fill: "forwards",
  }));
}
