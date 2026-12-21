import React, { type ReactNode } from "react";

const titles = {
  normal: "Normal distribution with lower and upper tails shaded",
  venn: "Three overlapping events with the probability of each region",
  roughPulley: "Masses of 4 kg and 3 kg connected over a pulley on a 25 degree incline",
  smoothPulley: "Masses of 5 kg and m kg connected over a pulley on a 20 degree incline",
  force: "Force P applied at 20 degrees above a 30 degree slope",
  projectile: "Path of a ball projected at 40 degrees from a cliff",
  rod: "Rod supported at A and B with the load and weight acting downwards",
  beam: "Beam hinged at A and connected at B to a cable at 35 degrees",
  ladder: "Ladder at 60 degrees with weight acting at the midpoint",
  speed: "Velocity from rest to 24 metres per second and back to rest",
  stages: "Velocity increasing from 4 to 20 then falling to 8 metres per second",
  reversal: "Velocity over four stages including a reversal of direction",
  chord: "Line intersecting a circle at A and B",
  locus: "Point P on the circular locus with distances to A and B",
  stationary: "A possible graph of f with the two given stationary points",
  reciprocal: "Two branches of the rational function and its asymptotes",
  oblique: "Curve with a vertical and a sloping asymptote",
  minimum: "Symmetric curve approaching a horizontal asymptote",
  enclosed: "Region between the parabola and the straight line",
  vectors: "Parallelogram OABC with adjacent sides OA and OC",
  sector: "Sector with the minor segment shaded",
  segment: "Chord AB with the major segment shaded",
  lens: "Common region of two circles of equal radius",
  trapezia: "Four equal-width trapezia under the chords of an exponential curve",
  sketch: "Coordinate axes for sketching the modulus function",
  modulus: "Modulus graph with two corners and a local maximum",
  semicircle: "Original upper semicircle before transformation",
};
type Diagram = keyof typeof titles;
type Point = [number, number];

function label(x: number, y: number, text: string, upright = false) {
  return <text x={x} y={y} textAnchor="middle" fill="#111" stroke="white" strokeWidth="3" paintOrder="stroke"
    fontFamily="Times New Roman, serif" fontStyle={upright ? "normal" : "italic"} fontSize="19">{text}</text>;
}
const dot = (x: number, y: number) => <circle cx={x} cy={y} r="3" fill="#111" stroke="none" />;
const shade = "#e0e3e6";

// A single mathematical coordinate system per plot. Sample disconnected branches independently.
function axes(ox: number, oy: number, sx: number, sy = sx, originAbove = false) {
  const X = (x: number) => ox + sx * x;
  const Y = (y: number) => oy - sy * y;
  const point = (x: number, y: number) => [X(x),Y(y)].map(v => +v.toFixed(2)).join(",");
  const curve = (f: (x: number) => number, a: number, b: number) => Array.from({ length: 161 }, (_,i) => {
    const x = a + (b-a)*i/160;
    return point(x, f(x));
  }).join(" ");
  const graph = (f: (x: number) => number, a: number, b: number) => <polyline points={curve(f,a,b)} strokeWidth="2.1" />;
  const guide = (a: Point, b: Point) => <path d={`M${point(...a)} L${point(...b)}`} strokeWidth="1.2" strokeDasharray="6 5" />;
  const frame = <>
    <path d={`M24 ${oy} H448 l-9 -4 m9 4 l-9 4 M${ox} 266 V14 l-4 9 m4 -9 l4 9`} strokeWidth="1.3" />
    {label(459,oy+6,"x")}{label(ox-14,21,"y")}{label(ox-13,oy+(originAbove ? -9 : 20),"O")}
  </>;
  return { X,Y,point,curve,graph,guide,frame };
}

function drawing(id: Diagram): ReactNode {
  switch (id) {
    case "normal": {
      const {X,Y,curve,graph} = axes(232,217,56,162);
      const f = (z: number) => Math.exp(-z*z/2);
      const a = -.841621, b = 1.281552;
      return <>
        <polygon points={`${curve(f,-3.65,a)} ${X(a)},217`} fill={shade} stroke="none" />
        <polygon points={`${curve(f,b,3.65)} ${X(b)},217`} fill={shade} stroke="none" />
        {graph(f,-3.65,3.65)}
        <path d={`M18 217 H458 M${X(a)} 217 V${Y(f(a))} M${X(b)} 217 V${Y(f(b))}`} />
        {label(X(a),240,"34",true)}{label(X(b),240,"48",true)}{label(409,241,"Height (cm)",true)}
        {label(94,144,"20%",true)}{label(376,151,"10%",true)}
        <path d="M112 151 L164 195 M359 159 L326 205" strokeWidth="1.1" />
      </>;
    }
    case "venn":
      return <>
        <rect x="16" y="6" width="448" height="268" />
        <circle cx="188" cy="100" r="84" /><circle cx="292" cy="100" r="84" /><circle cx="240" cy="182" r="84" />
        {label(97,41,"A")}{label(382,41,"B")}{label(330,251,"C")}
        {label(150,91,"0.12",true)}{label(330,91,"0.15",true)}{label(240,226,"0.18",true)}
        {label(240,79,"0.08",true)}{label(186,161,"0.06",true)}{label(294,161,"0.09",true)}
        {label(240,132,"0.10",true)}{label(66,246,"0.22",true)}
      </>;
    case "roughPulley":
    case "smoothPulley": {
      const rough = id === "roughPulley";
      const angle = rough ? 25 : 20;
      const h = 328*Math.tan(angle*Math.PI/180);
      return <>
        <path d={`M40 240 H368 V${240-h} Z M107 240 A67 67 0 0 0 ${40+67*Math.cos(angle*Math.PI/180)} ${240-67*Math.sin(angle*Math.PI/180)}`} />
        {label(141,223,angle+"°",true)}
        <g transform={`translate(368 ${240-h})`}>
          <g transform={`rotate(-${angle})`}>
            <rect x="-209" y="-30" width="46" height="30" fill="white" />
            <path d="M-163 -15 H0" />
            <circle r="15" fill="white" />{dot(0,0)}
          </g>
          <path d="M15 0 V100" /><rect x="0" y="100" width="30" height="34" fill="white" />
          {label(62,122,rough ? "B  3 kg" : "B  m kg",true)}
        </g>
        {label(161,114,"A  "+(rough ? "4" : "5")+" kg",true)}
      </>;
    }
    case "force":
      return <>
        <path d="M40 246 H390 V43.93 Z M116 246 A76 76 0 0 0 105.82 208" />
        <g transform="translate(208 149) rotate(-30)">
          <rect x="-25" y="-34" width="50" height="34" fill="white" />
          <path d="M25 -17 H156" strokeDasharray="5 5" strokeWidth="1.1" />
          <path d="M25 -17 l132 0 -10 -4 m10 4 -10 4" transform="rotate(-20 25 -17)" />
          <path d="M91 -17 A66 66 0 0 0 87.02 -39.57" />
        </g>
        {label(144,224,"30°",true)}{label(317,45,"20°",true)}{label(287,20,"P")}{label(159,122,"10 kg",true)}
      </>;
    case "projectile": {
      const u = 20*Math.cos(40*Math.PI/180), v = 20*Math.sin(40*Math.PI/180);
      const {graph} = axes(93,87,5);
      return <>
        <path d="M16 87 H93 V247 H458" /><path d="M93 87 H221" strokeDasharray="5 5" />
        {graph(x => v*x/u - 4.9*(x/u)**2,0,64.108)}
        <path d="M93 87 l76.60 -64.28 -11 3 m11 -3 -5 10 M146 87 A53 53 0 0 0 133.6 52.93" />
        {dot(93,87)}{label(55,173,"32 m",true)}{label(164,67,"40°",true)}{label(248,25,"20 m s⁻¹",true)}
      </>;
    }
    case "rod":
      return <>
        <path d="M44 159 H436" strokeWidth="5" />
        {[44,436].map(x => <path key={x} d={`M${x} 162 l-13 24 h26 Z`} />)}
        {[142,240].map(x => <path key={x} d={`M${x} 49 V148 l-5 -11 m5 11 5 -11`} />)}
        {label(28,157,"A")}{label(452,157,"B")}{label(142,38,"120 N",true)}{label(240,38,"80 N",true)}
        <path d="M44 212 H142 M142 168 V221 M44 195 V255 M436 195 V255 M44 245 H436" strokeWidth="1" />
        {label(93,216,"1 m",true)}{label(240,250,"4 m",true)}
      </>;
    case "beam":
      return <>
        <path d="M92 10 V258 M92 23 L349 203 M92 203 H349" />
        <path d="M92 203 H349" strokeWidth="5" />{dot(92,203)}
        <path d="M275 203 A74 74 0 0 1 288.38 160.55 M220.5 203 V260 l-5 -10 m5 10 5 -10" />
        {label(72,208,"A")}{label(367,208,"B")}{label(250,180,"35°",true)}
        {label(152,225,"5 m",true)}{label(264,255,"200 N",true)}{label(256,112,"Cable",true)}
      </>;
    case "ladder":
      return <>
        <path d="M72 248 H320 V12 M267 248 A71 71 0 0 0 231.5 186.51" />
        <path d="M196 248 L320 33.23" strokeWidth="5" />
        <path d="M258 140.61 V215 l-5 -10 m5 10 5 -10" />
        {label(209,140,"5 m",true)}{label(289,184,"180 N",true)}{label(279,233,"60°",true)}
        {label(391,70,"Smooth wall",true)}{label(144,270,"Rough ground",true)}
      </>;
    case "speed":
    case "stages":
    case "reversal": {
      const reverse = id === "reversal";
      const pts: Point[] = id === "speed" ? [[0,0],[8,24],[20,24],[26,0]]
        : reverse ? [[0,0],[4,12],[8.75,12],[17.75,-6],[20.75,-6]]
        : [[0,4],[5,20],[9,8],[15,8]];
      const y0 = reverse ? 174 : 227;
      const {point,X,Y,guide} = axes(62,y0,341/pts[pts.length-1][0],reverse ? 10 : (y0-55)/pts[1][1]);
      return <>
        <path d={`M62 263 V24 l-4 9 m4 -9 4 9 M43 ${y0} H450 l-9 -4 m9 4 -9 4`} />
        {label(106,23,"v (m s⁻¹)",true)}{label(450,y0+24,"t (s)",true)}{label(46,y0+20,"O")}
        {pts.map(([x,y],i) => <g key={x}>
          {x*y !== 0 && guide([x,0],[x,y])}
          {i > 0 && (!reverse || i === 1) && label(X(x),y0+21,String(x),true)}
          {y !== 0 && pts.findIndex(p => p[1] === y) === i && <>
            {guide([0,y],[x,y])}
            {(!reverse || y < 0) && label(38,Y(y)+5,String(y).replace("-","−"),true)}
          </>}
        </g>)}
        <polyline strokeWidth="2.4" points={pts.map(p => point(...p)).join(" ")} />
        {reverse && <>{label(X(6.375),40,"t s")}{label(X(19.25),259,"3 s",true)}</>}
      </>;
    }
    case "chord": {
      const {X,Y,frame,graph} = axes(192,119,20);
      const a = (8-2*Math.sqrt(31))/5, b = (8+2*Math.sqrt(31))/5;
      const line = (x: number) => 2*x-4;
      return <>{frame}<circle cx={X(2)} cy={Y(-1)} r={100} />{graph(line,-1.55,4.45)}
        {dot(X(a),Y(line(a)))}{dot(X(b),Y(line(b)))}
        {label(X(a)-15,Y(line(a))+7,"A")}{label(X(b)+16,Y(line(b))+2,"B")}
      </>;
    }
    case "locus": {
      const {X,Y,frame,point} = axes(280,140,49);
      const p: Point = [-3,Math.sqrt(3)];
      return <>{frame}<circle cx={X(-2)} cy={Y(0)} r={98} />
        <path d={`M${point(-1,0)} L${point(...p)} L${point(2,0)}`} />
        {dot(X(-1),140)}{dot(X(2),140)}{dot(X(p[0]),Y(p[1]))}
        {label(120,45,"P")}{label(X(-1),162,"B")}{label(X(2),162,"A")}
      </>;
    }
    case "stationary": {
      const {frame,graph,X,Y} = axes(267,163,63,24,true);
      return <>{frame}{graph(x => 1+4*Math.cos((x+2)*Math.PI/3),-3.6,2.6)}
        {dot(X(-2),Y(5))}{dot(X(1),Y(-3))}{label(X(-2),29,"(−2, 5)")}{label(X(1),258,"(1, −3)")}
        {label(390,85,"y = f(x)")}
      </>;
    }
    case "reciprocal": {
      const {frame,graph,guide} = axes(160,168,30,15);
      const f = (x: number) => 2+7/(x-3);
      return <>{frame}{guide([3,-6],[3,9.5])}{guide([-4.4,2],[9.2,2])}{graph(f,-4.3,2.15)}{graph(f,3.92,9)}</>;
    }
    case "oblique": {
      const {frame,graph,guide} = axes(193,167,39,17,true);
      const f = (x: number) => x+1+2/(x-1);
      return <>{frame}{guide([1,-5.5],[1,8.6])}{guide([-4.1,-3.1],[6,7])}{graph(f,-4,.72)}{graph(f,1.33,6)}</>;
    }
    case "minimum": {
      const {frame,guide,graph} = axes(238,91,32,38);
      return <>{frame}{guide([-6.45,1],[6.45,1])}{graph(x => 1-5/(x*x+1),-6.35,6.35)}</>;
    }
    case "enclosed": {
      const {frame,curve,graph} = axes(184,229,60,17);
      const f = (x: number) => x*x;
      return <><polygon points={curve(f,-1,3)} stroke="none" fill={shade} />{frame}
        {graph(f,-2.5,3.45)}{graph(x => 2*x+3,-2.3,4.1)}
        {label(88,87,"y = x²")}{label(414,112,"y = 2x + 3")}
      </>;
    }
    case "trapezia": {
      const {frame,graph,X,Y} = axes(70,229,171,192);
      const f = (x: number) => Math.exp(-x);
      return <>{frame}{[0,.5,1,1.5,2].map((x,i) => <g key={x}>
        {i > 0 && <path strokeWidth="1.25" d={`M${X(x)} 229 V${Y(f(x))} L${X(x-.5)} ${Y(f(x-.5))}`} />}
        {dot(X(x),Y(f(x)))}{i > 0 && label(X(x),252,String(x),true)}
      </g>)}{graph(f,0,2)}{<text x="250" y="115" fontFamily="Times New Roman, serif" fontStyle="italic" fontSize="19" fill="#111" stroke="none">y = e<tspan dy="-8" fontSize="14">−x</tspan></text>}</>;
    }
    case "sketch":
    case "modulus": {
      const {frame,graph} = axes(100,225,70,43);
      const f = (x: number) => Math.abs((x-1)*(x-3));
      return <>{frame}{id === "modulus" && <>{graph(f,-.35,1)}{graph(f,1,3)}{graph(f,3,4.35)}
        {label(170,248,"1",true)}{label(310,248,"3",true)}{label(240,168,"(2, 1)")}{label(84,102,"3",true)}</>}</>;
    }
    case "semicircle":
      return <>{axes(240,224,91).frame}<path d="M58 224 A182 182 0 0 1 422 224" strokeWidth="2" />
        {label(58,246,"−2",true)}{label(422,246,"2",true)}</>;
    case "vectors":
      return <><path d="M50 222 H330 L430 54 H150 Z M116 222 A66 66 0 0 0 83.76 165.3" />
        <path d="M184 217 l10 5 -10 5 M92 140 l10 -5 1 11" />
        {label(36,240,"O")}{label(341,240,"A")}{label(441,47,"B")}{label(139,47,"C")}{label(119,188,"θ")}
      </>;
    case "sector":
    case "segment": {
      const sector = id === "sector";
      const r = sector ? 191 : 113, cy = sector ? 236 : 141;
      const x = r*Math.sqrt(3)/2, y = cy-r/2;
      return <>
        <path d={`M${240-x} ${y} A${r} ${r} 0 ${sector ? "0 1" : "1 0"} ${240+x} ${y} Z`} fill={shade} />
        {!sector && <path d={`M${240-x} ${y} A${r} ${r} 0 0 1 ${240+x} ${y}`} />}
        <path d={`M${240-x} ${y} L240 ${cy} L${240+x} ${y} M214.02 ${cy-15} A30 30 0 0 1 265.98 ${cy-15}`} />
        {label(240,cy+22,"O")}{label(240,cy-37,sector ? "2π/3" : "θ")}
        {label(240-x-15,y+6,"A")}{label(240+x+15,y+6,"B")}
        {label(sector ? 147 : 166,sector ? 212 : 134,sector ? "6 cm" : "8 cm",true)}
        {!sector && label(240,y-10,"8√3 cm",true)}
      </>;
    }
    case "lens": {
      const y = 112*Math.sqrt(3)/2;
      return <><path d={`M240 ${140-y} a112 112 0 0 1 0 ${2*y} a112 112 0 0 1 0 ${-2*y}`} fill={shade} stroke="none" />
        <circle cx="184" cy="140" r="112" /><circle cx="296" cy="140" r="112" />
        <path d="M184 140 H296" />{dot(184,140)}{dot(296,140)}
        {label(170,146,"A")}{label(310,146,"B")}{label(240,131,"5 cm",true)}
      </>;
    }
  }
}

export default function ExamDiagram({ id }: { id: string }) {
  if (!Object.hasOwn(titles, id)) return null;
  const figure = id as Diagram;
  return (
    <figure className="mx-auto my-4 max-w-[30rem] break-inside-avoid bg-white text-black">
      <svg className="block h-auto w-full" viewBox="0 0 480 280" role="img" aria-label={titles[figure]}
        stroke="#111" strokeWidth="1.65" fill="none" strokeLinecap="round" strokeLinejoin="round">
        <title>{titles[figure]}</title>
        {drawing(figure)}
      </svg>
      <figcaption className="pb-1 text-center font-sans text-[13px] font-semibold">Diagram not to scale</figcaption>
    </figure>
  );
}
