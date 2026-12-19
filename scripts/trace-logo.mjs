// Traces img/logo.png into SVG path data used to extrude the 3D emblem.
import potrace from 'potrace';
import fs from 'node:fs';
const src = process.argv[2];
potrace.trace(src, { threshold: 128, turdSize: 40, optTolerance: 0.25, alphaMax: 1.0, turnPolicy: potrace.Potrace.TURNPOLICY_MINORITY }, (err, svg) => {
  if (err) throw err;
  fs.writeFileSync(process.argv[3], svg);
  console.log(svg.length);
});
