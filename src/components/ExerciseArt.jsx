const MUTED = '#758596'
const ACCENT = '#d7ff3f'
const GROUND = '#2b3644'
const CAPTION = '#8795a6'

const STAND = [[[65, 102], [65, 126], [82, 126]]]
const ARMS_DOWN = [[[64, 56], [66, 82]]]

function p(head, shoulder, hip, arms = [], legs = STAND) {
  return { head, shoulder, hip, arms, legs }
}

function Dumbbell({ x, y, rot = 0, color }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot})`} fill={color} stroke={color}>
      <line x1="-9" y1="0" x2="9" y2="0" strokeWidth="4" strokeLinecap="round" />
      <rect x="-14" y="-6.5" width="6" height="13" rx="2" stroke="none" />
      <rect x="8" y="-6.5" width="6" height="13" rx="2" stroke="none" />
    </g>
  )
}

function TwoDumbbells({ y, x1 = 48, x2 = 82, rot = 0, color }) {
  return (
    <>
      <Dumbbell x={x1} y={y} rot={rot} color={color} />
      <Dumbbell x={x2} y={y} rot={rot} color={color} />
    </>
  )
}

function Kettlebell({ x, y, color }) {
  return (
    <g fill="none" stroke={color}>
      <circle cx={x} cy={y} r="8" fill={color} stroke="none" />
      <path d={`M ${x - 5} ${y - 4} C ${x - 5} ${y - 17}, ${x + 5} ${y - 17}, ${x + 5} ${y - 4}`} strokeWidth="3.2" strokeLinecap="round" />
    </g>
  )
}

function Barbell({ x1, x2, y, color }) {
  return (
    <g stroke={color} fill={color}>
      <line x1={x1} y1={y} x2={x2} y2={y} strokeWidth="3.5" strokeLinecap="round" />
      <rect x={x1 - 3} y={y - 11} width="6" height="22" rx="2" stroke="none" />
      <rect x={x2 - 3} y={y - 11} width="6" height="22" rx="2" stroke="none" />
    </g>
  )
}

function Figure({ pose, color }) {
  const [sx, sy] = pose.shoulder
  const [hx, hy] = pose.hip
  return (
    <g fill="none" stroke={color} strokeLinecap="round" strokeLinejoin="round">
      <line x1={sx} y1={sy} x2={hx} y2={hy} strokeWidth="7" />
      {pose.arms.map(([elbow, hand], index) => (
        <polyline key={`arm-${index}`} points={`${sx},${sy} ${elbow[0]},${elbow[1]} ${hand[0]},${hand[1]}`} strokeWidth="5" />
      ))}
      {pose.legs.map(([knee, ankle, toe], index) => (
        <polyline
          key={`leg-${index}`}
          points={`${hx},${hy} ${knee[0]},${knee[1]} ${ankle[0]},${ankle[1]}${toe ? ` ${toe[0]},${toe[1]}` : ''}`}
          strokeWidth="5.5"
        />
      ))}
      <circle cx={pose.head[0]} cy={pose.head[1]} r="6.6" fill={color} stroke="none" />
    </g>
  )
}

const standardLegs = STAND
const hingeLegs = [[[48, 100], [54, 126], [70, 126]]]

function hingePose() {
  return p([88, 32], [80, 46], [44, 72], [[[80, 64], [82, 88]]], hingeLegs)
}

function standingFrontPose(arms) {
  return p(
    [65, 22],
    [65, 38],
    [65, 76],
    arms,
    [
      [[54, 102], [54, 126], [60, 126]],
      [[76, 102], [76, 126], [82, 126]]
    ]
  )
}

function getArt(art) {
  switch (art) {
    case 'goblet-squat':
      return {
        start: {
          pose: p([65, 22], [65, 38], [66, 76], [[[82, 54], [80, 44]]], [[[66, 102], [66, 126], [82, 126]]]),
          equip: <Kettlebell x={80} y={53} color={MUTED} />
        },
        end: {
          pose: p([58, 40], [62, 56], [52, 92], [[[78, 64], [86, 56]]], [[[84, 97], [62, 126], [78, 126]]]),
          equip: <Kettlebell x={86} y={65} color={ACCENT} />
        }
      }

    case 'bodyweight-squat':
      return {
        start: {
          pose: p([65, 22], [65, 38], [66, 76], [[[82, 42], [100, 40]]], [[[66, 102], [66, 126], [82, 126]]])
        },
        end: {
          pose: p([58, 40], [62, 56], [52, 92], [[[78, 58], [100, 58]]], [[[84, 97], [62, 126], [78, 126]]])
        }
      }

    case 'barbell-squat':
      return {
        start: {
          pose: p([65, 22], [65, 38], [66, 76], [[[52, 54], [48, 40]]], [[[66, 102], [66, 126], [82, 126]]]),
          equip: <Barbell x1={44} x2={86} y={38} color={MUTED} />
        },
        end: {
          pose: p([58, 40], [62, 56], [52, 92], [[[50, 66], [46, 56]]], [[[84, 97], [62, 126], [78, 126]]]),
          equip: <Barbell x1={41} x2={83} y={54} color={ACCENT} />
        }
      }

    case 'db-rdl':
    case 'kb-rdl': {
      const kb = art === 'kb-rdl'
      return {
        start: {
          pose: p([60, 20], [60, 36], [62, 74], ARMS_DOWN, [[[63, 101], [63, 126], [80, 126]]]),
          equip: kb ? <Kettlebell x={66} y={94} color={MUTED} /> : <Dumbbell x={66} y={84} color={MUTED} />
        },
        end: {
          pose: hingePose(),
          equip: kb ? <Kettlebell x={82} y={99} color={ACCENT} /> : <Dumbbell x={82} y={91} color={ACCENT} />
        }
      }
    }

    case 'db-ohp':
    case 'barbell-ohp': {
      const bar = art === 'barbell-ohp'
      return {
        start: {
          pose: p([65, 24], [65, 40], [66, 78], [[[81, 54], [78, 42]]], [[[66, 102], [66, 126], [82, 126]]]),
          equip: bar ? <Barbell x1={52} x2={92} y={42} color={MUTED} /> : <Dumbbell x={78} y={40} color={MUTED} />
        },
        end: {
          pose: p([65, 32], [65, 46], [66, 84], [[[66, 30], [68, 15]]], [[[66, 106], [66, 126], [82, 126]]]),
          equip: bar ? <Barbell x1={48} x2={88} y={14} color={ACCENT} /> : <Dumbbell x={68} y={11} color={ACCENT} />
        }
      }
    }

    case 'barbell-row':
      return {
        start: {
          pose: hingePose(),
          equip: <Barbell x1={62} x2={106} y={90} color={MUTED} />
        },
        end: {
          pose: p([88, 32], [80, 46], [44, 72], [[[64, 52], [68, 73]]], hingeLegs),
          equip: <Barbell x1={48} x2={92} y={73} color={ACCENT} />
        }
      }

    case 'one-arm-row':
    case 'kb-one-arm-row': {
      const kb = art === 'kb-one-arm-row'
      return {
        start: {
          pose: p([88, 32], [80, 46], [44, 72], [[[70, 62], [62, 78]], [[82, 64], [86, 86]]], hingeLegs),
          equip: kb ? <Kettlebell x={86} y={98} color={MUTED} /> : <Dumbbell x={86} y={92} color={MUTED} />
        },
        end: {
          pose: p([88, 32], [80, 46], [44, 72], [[[70, 62], [62, 78]], [[63, 52], [68, 72]]], hingeLegs),
          equip: kb ? <Kettlebell x={68} y={83} color={ACCENT} /> : <Dumbbell x={68} y={75} color={ACCENT} />
        }
      }
    }

    case 'alt-curl':
    case 'hammer-curl':
    case 'barbell-curl': {
      if (art === 'barbell-curl') {
        return {
          start: {
            pose: standingFrontPose([[[46, 58], [48, 82]], [[84, 58], [82, 82]]]),
            equip: <Barbell x1={30} x2={100} y={86} color={MUTED} />
          },
          end: {
            pose: standingFrontPose([[[45, 58], [50, 48]], [[85, 58], [80, 48]]]),
            equip: <Barbell x1={30} x2={100} y={46} color={ACCENT} />
          }
        }
      }
      const hammer = art === 'hammer-curl'
      return {
        start: {
          pose: standingFrontPose([[[48, 58], [48, 82]], [[82, 58], [82, 82]]]),
          equip: <TwoDumbbells y={87} x1={48} x2={82} rot={hammer ? 90 : 0} color={MUTED} />
        },
        end: {
          pose: standingFrontPose([[[48, 58], [48, 82]], [[82, 58], [77, 44]]]),
          equip: (
            <>
              <Dumbbell x={48} y={87} rot={hammer ? 90 : 0} color={ACCENT} />
              <Dumbbell x={76} y={41} rot={90} color={ACCENT} />
            </>
          )
        }
      }
    }

    case 'calf-raise':
    case 'single-calf-raise': {
      const single = art === 'single-calf-raise'
      const wall = (
        <line x1="102" y1="62" x2="102" y2="128" stroke={GROUND} strokeWidth="4" strokeLinecap="round" />
      )
      const otherLegStart = single ? [[[40, 96], [30, 112], [42, 114]]] : []
      const otherLegEnd = single ? [[[40, 92], [30, 108], [42, 110]]] : []
      return {
        start: {
          pose: p([62, 20], [62, 36], [64, 74], [[[68, 56], [97, 70]]], [...otherLegStart, [[64, 100], [64, 124], [82, 124]]]),
          equip: wall
        },
        end: {
          pose: p([62, 20], [62, 36], [64, 74], [[[68, 56], [97, 70]]], [...otherLegEnd, [[64, 100], [64, 111], [83, 126]]]),
          equip: wall
        }
      }
    }

    case 'plank':
      return {
        start: {
          pose: p([24, 86], [38, 97], [72, 97], [[[38, 124], [54, 124]]], [[[94, 124], [112, 124], [118, 126]]])
        },
        end: {
          pose: p([24, 86], [38, 98], [72, 98], [[[38, 124], [54, 124]]], [[[94, 110], [114, 124], [120, 127]]])
        }
      }

    case 'side-plank':
      return {
        start: {
          pose: p([105, 58], [93, 74], [60, 108], [[[92, 126], [112, 126]], [[99, 60], [104, 46]]], [[[42, 122], [26, 126]]])
        },
        end: {
          pose: p([105, 42], [93, 58], [58, 94], [[[92, 124], [112, 126]], [[102, 46], [110, 28]]], [[[40, 110], [22, 124], [16, 128]]])
        }
      }

    case 'floor-press':
      return {
        start: {
          pose: p([22, 115], [38, 119], [72, 120], [[[32, 125], [38, 97]]], [[[97, 88], [108, 124], [122, 124]]]),
          equip: <Dumbbell x={38} y={92} color={MUTED} />
        },
        end: {
          pose: p([22, 115], [38, 119], [72, 120], [[[38, 92], [38, 67]]], [[[97, 88], [108, 124], [122, 124]]]),
          equip: <Dumbbell x={38} y={61} color={ACCENT} />
        }
      }

    case 'deadlift':
      return {
        start: {
          pose: p([86, 42], [80, 56], [50, 80], [[[82, 78], [84, 102]]], [[[60, 101], [60, 126], [76, 126]]]),
          equip: <Barbell x1={62} x2={108} y={104} color={MUTED} />
        },
        end: {
          pose: p([62, 20], [62, 36], [64, 74], ARMS_DOWN, [[[64, 101], [64, 126], [80, 126]]]),
          equip: <Barbell x1={42} x2={90} y={86} color={ACCENT} />
        }
      }

    case 'lunge':
      return {
        start: {
          pose: p([65, 22], [65, 38], [65, 76], [[[67, 58], [69, 82]]], [[[65, 102], [65, 126], [81, 126]]]),
          equip: <Dumbbell x={69} y={87} color={MUTED} />
        },
        end: {
          pose: p([62, 38], [62, 54], [62, 94], [[[66, 72], [68, 94]]], [[[38, 116], [20, 124], [12, 127]], [[74, 102], [74, 126], [90, 126]]]),
          equip: <Dumbbell x={68} y={99} color={ACCENT} />
        }
      }

    case 'triceps-overhead':
      return {
        start: {
          pose: p([65, 26], [65, 42], [66, 80], [[[83, 28], [52, 38]]], [[[66, 103], [66, 126], [82, 126]]]),
          equip: <Dumbbell x={46} y={38} rot={90} color={MUTED} />
        },
        end: {
          pose: p([65, 26], [65, 42], [66, 80], [[[77, 23], [72, 9]]], [[[66, 103], [66, 126], [82, 126]]]),
          equip: <Dumbbell x={72} y={6} rot={90} color={ACCENT} />
        }
      }

    case 'lateral-raise':
      return {
        start: {
          pose: standingFrontPose([[[46, 60], [44, 84]], [[84, 60], [86, 84]]]),
          equip: <TwoDumbbells y={88} x1={44} x2={86} color={MUTED} />
        },
        end: {
          pose: standingFrontPose([[[39, 46], [20, 42]], [[91, 46], [110, 42]]]),
          equip: <TwoDumbbells y={41} x1={18} x2={112} color={ACCENT} />
        }
      }

    case 'dead-bug':
      return {
        start: {
          pose: p([26, 112], [42, 116], [78, 119], [[[42, 93], [42, 72]]], [[[78, 87], [100, 93], [108, 95]]])
        },
        end: {
          pose: p(
            [26, 110],
            [42, 116],
            [78, 119],
            [
              [[28, 110], [14, 106]],
              [[44, 93], [44, 72]]
            ],
            [
              [[100, 118], [120, 120], [126, 121]],
              [[78, 87], [100, 93], [108, 95]]
            ]
          )
        }
      }

    case 'glute-bridge':
      return {
        start: {
          pose: p([24, 117], [40, 120], [74, 122], [[[60, 125], [60, 124]]], [[[101, 86], [112, 124], [124, 124]]])
        },
        end: {
          pose: p([24, 111], [40, 120], [74, 97], [[[60, 118], [60, 113]]], [[[101, 86], [112, 124], [124, 124]]])
        }
      }

    case 'bird-dog':
      return {
        start: {
          pose: p(
            [28, 80],
            [42, 90],
            [80, 92],
            [
              [[42, 108], [42, 126]],
              [[50, 108], [50, 126]]
            ],
            [
              [[86, 126], [102, 124]],
              [[92, 126], [108, 124]]
            ]
          )
        },
        end: {
          pose: p(
            [28, 80],
            [42, 90],
            [80, 92],
            [
              [[26, 84], [12, 78]],
              [[44, 108], [42, 126]]
            ],
            [
              [[103, 92], [122, 94], [128, 93]],
              [[86, 126], [102, 124]]
            ]
          )
        }
      }

    case 'pushup':
    case 'diamond-pushup':
    case 'incline-pushup':
    default: {
      if (art === 'incline-pushup') {
        const box = (color) => (
          <g>
            <rect x="68" y="112" width="40" height="16" rx="3" fill="none" stroke={color} strokeWidth="4" />
            <line x1="68" y1="112" x2="108" y2="112" stroke={color} strokeWidth="4" strokeLinecap="round" />
          </g>
        )
        return {
          start: {
            pose: p([101, 63], [87, 74], [54, 106], [[[87, 96], [88, 111]]], [[[30, 124], [20, 126]]]),
            equip: box(MUTED)
          },
          end: {
            pose: p([101, 86], [87, 96], [58, 114], [[[72, 100], [88, 111]]], [[[30, 125], [20, 127]]]),
            equip: box(ACCENT)
          }
        }
      }
      const diamond = art === 'diamond-pushup'
      return {
        start: {
          pose: p([22, 74], [38, 84], [72, 97], [[[38, 105], [38, 126]]], [[[95, 110], [115, 124], [121, 127]]]),
          equip: diamond ? <path d="M38 120 L44 126 L38 132 L32 126 Z" fill="none" stroke={MUTED} strokeWidth="2.4" /> : null
        },
        end: {
          pose: p([22, 99], [36, 108], [72, 114], [[[54, 108], [38, 126]]], [[[95, 120], [115, 126], [121, 127]]]),
          equip: diamond ? <path d="M38 120 L44 126 L38 132 L32 126 Z" fill="none" stroke={ACCENT} strokeWidth="2.4" /> : null
        }
      }
    }
  }
}

function Panel({ frame, color, x, label }) {
  return (
    <g transform={`translate(${x} 0)`}>
      <line x1="10" y1="128" x2="120" y2="128" stroke={GROUND} strokeWidth="2.5" strokeLinecap="round" />
      {frame.pose && <Figure pose={frame.pose} color={color} />}
      {frame.equip}
      <text x="65" y="147" textAnchor="middle" fontSize="9.5" fontWeight="700" letterSpacing="0.6" fill={CAPTION}>
        {label}
      </text>
    </g>
  )
}

export default function ExerciseArt({ art, name, className = '' }) {
  const frames = getArt(art)
  return (
    <svg
      className={`exercise-art ${className}`}
      viewBox="0 0 260 154"
      role="img"
      aria-label={name ? `Ilustración de ${name}: posición inicial y final` : 'Ilustración del ejercicio'}
    >
      <Panel frame={frames.start} color={MUTED} x={0} label="INICIO" />
      <Panel frame={frames.end} color={ACCENT} x={130} label="FINAL" />
      <g fill="none" stroke={ACCENT} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" opacity="0.9">
        <path d="M126 76 H134" />
        <path d="M131 72 L135 76 L131 80" />
      </g>
    </svg>
  )
}
