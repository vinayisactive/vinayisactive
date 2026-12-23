"use client"

import { Handle, NodeTypes, Position, type HandleProps, type Node, type NodeProps } from "@xyflow/react"
import Image, { type StaticImageData } from "next/image"
import pfp from '@/public/pfp.jpeg'
import Link from "next/link"
import { GitHubCalendar } from "react-github-calendar"
import { FaGithub } from "react-icons/fa"
import { useId, useState } from "react"
import { MOBILE_QUERY, useMediaQuery } from "@/hooks/use-media-query"
import { useDebug } from "./debug-context"

type IntroductionNodeData = { label: string };
type ExperienceNodeData = {
  company: string;
  role: string;
  period: string;
  details: string[];
  media: string | StaticImageData | null;
};
type ProjectNodeData = {
  title: string;
  tag: string;
  media: StaticImageData;
  link: string;
  description: string;
};
type GithubNodeData = { username: string };

type IntroductionFlowNode = Node<IntroductionNodeData, "introduction">;
type ExperienceFlowNode = Node<ExperienceNodeData, "experience">;
type ProjectFlowNode = Node<ProjectNodeData, "project">;
type TwitterFlowNode = Node<Record<string, never>, "twitter">;
type GithubFlowNode = Node<GithubNodeData, "github">;

function CoordinateBadge({ x, y }: { x?: number, y?: number }) {
  const { showCoordinates } = useDebug();
  if (!showCoordinates || x === undefined || y === undefined) return null;
  return (
    <div className="absolute -top-3 -right-3 bg-black text-white text-[10px] font-mono px-2 py-1 z-[100] shadow-lg pointer-events-none rounded">
      X: {Math.round(x)} | Y: {Math.round(y)}
    </div>
  )
}

/** An invisible connection point, set just inside the card so lines meet its edge. */
function Port({ className = "", ...props }: Pick<HandleProps, "id" | "type" | "position" | "className">) {
  return <Handle {...props} className={`port ${className}`} />;
}

/**
 * Every card takes connections the same way: in on the left, out on the right (desktop),
 * or top to bottom (phones, set off-centre so stacked cards still connect with a curve).
 */
function Ports() {
  return (
    <>
      <Port id="in" type="target" position={Position.Left} />
      <Port id="out" type="source" position={Position.Right} />
      <Port id="prev" type="target" position={Position.Top} className="left-[30%]!" />
      <Port id="next" type="source" position={Position.Bottom} className="left-[70%]!" />
    </>
  );
}

function IntroductionNode({ positionAbsoluteX, positionAbsoluteY }: NodeProps<IntroductionFlowNode>) {
  return (
    <div className="relative">
      <CoordinateBadge x={positionAbsoluteX} y={positionAbsoluteY} />
      <div className="relative bg-white float float-lift overflow-hidden flex flex-col w-[327px] md:w-[580px]">

        {/* Content */}
        <div className="flex flex-col md:flex-row">

          {/* Left: text */}
          <div className="flex-1 flex flex-col justify-center p-5 md:p-8 gap-3">
            <h1 className="font-mono text-lg font-black text-black leading-snug">
              I&apos;m Vinay Chaudhary, Backend Engineer &amp; Systems Thinker.
            </h1>
            <p className="font-mono text-sm text-gray-500 leading-relaxed">
              I build scalable backends, obsess over clean data models, and re-architect legacy systems for clarity and scale. When I&apos;m not shipping code, I&apos;m collecting keycaps and reading about databases. Based in India.
            </p>
          </div>

          {/* Right: photo 30% */}
          <div className="shrink-0 md:w-[30%]">
            <div className="relative w-full h-full min-h-[200px]">
              <Image src={pfp} alt="Vinay" fill loading="eager" sizes="(width < 48rem) 327px, 174px" className="object-cover object-center" />
            </div>
          </div>

        </div>
      </div>
      <Ports />
    </div>
  )
}

function ExperienceNode({ data, positionAbsoluteX, positionAbsoluteY }: NodeProps<ExperienceFlowNode>) {
  return (
    <div className="relative w-[327px] md:w-[480px] bg-white float float-lift p-4 md:p-6">
      <CoordinateBadge x={positionAbsoluteX} y={positionAbsoluteY} />
      <div className="flex justify-start items-center gap-4">
        {data.media && (
           // eslint-disable-next-line @next/next/no-img-element
           <img src={typeof data.media === 'string' ? data.media : data.media.src} alt={`${data.company} logo`} width={80} height={50} className="object-contain mb-4 rounded-lg" />
          )}

        <div className="flex flex-col mb-4 border-b border-(--hairline) pb-3 w-full">
            <h3 className="text-2xl font-black text-black uppercase tracking-tight leading-none">{data.company}</h3>
            <p className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 text-sm mt-2">
              <span className="font-mono text-black font-bold">{data.role}</span>
              <span className="flex items-center gap-1.5 text-gray-500 tabular-nums">
                {data.period.endsWith("Now") && <span className="h-2 w-2 rounded-full bg-green-500" />}
                {data.period}
              </span>
            </p>
         </div>
      </div>

      <ul className="space-y-3">
        {data.details.map((detail, idx) => (
          <li key={idx} className="flex items-start gap-3">
            <div className="mt-1.5 w-1.5 h-1.5 rounded-full bg-neutral-400 shrink-0" />
            <span className=" text-black leading-snug">{detail}</span>
          </li>
        ))}
      </ul> 

      <Ports />
    </div>
  )
}

function ProjectNode({ data, positionAbsoluteX, positionAbsoluteY }: NodeProps<ProjectFlowNode>) {
  const [isDescriptionVisible, setIsDescriptionVisible] = useState(false);
  const descriptionId = useId();
  const actionClass = "text-xs font-mono font-bold text-black bg-white px-2.5 py-1 rounded-lg border border-black/15 cursor-pointer hover:bg-black hover:text-white transition-colors duration-150";

  return (
    <div className="relative w-60 bg-white float float-lift p-3">
      <CoordinateBadge x={positionAbsoluteX} y={positionAbsoluteY} />
      <div id={descriptionId} className="relative w-full h-32 bg-neutral-100 rounded-lg border border-(--hairline) overflow-hidden mb-3">
        {isDescriptionVisible ? (
          <p className="p-2 text-sm leading-snug text-black">{data.description}</p>
        ) : (
          <Image src={data.media} fill sizes="240px" alt="" className="object-cover" />
        )}
      </div>
      <h4 className="font-mono text-lg leading-none text-black">{data.title}</h4>
      <span className="text-xs font-mono text-white bg-blue-700 px-1.5 py-0.5 rounded">{data.tag}</span>

      <div className="flex gap-2 mt-2">
        <Link href={data.link} target="_blank" aria-label={`Live preview of ${data.title}`} className={actionClass}>
          Live
        </Link>
        <button
          type="button"
          onClick={() => setIsDescriptionVisible((visible) => !visible)}
          aria-expanded={isDescriptionVisible}
          aria-controls={descriptionId}
          aria-label={`About ${data.title}`}
          className={actionClass}
        >
          About
        </button>
      </div>

      <Ports />
    </div>
  )
}

function TwitterNode({ positionAbsoluteX, positionAbsoluteY }: NodeProps<TwitterFlowNode>) {
  return (
    <div className="relative">
      <CoordinateBadge x={positionAbsoluteX} y={positionAbsoluteY} />
      <a
        href="https://x.com/vinayisactive"
        target="_blank"
        rel="noopener noreferrer"
        className="flex items-center gap-2 bg-black text-white float-low px-4 py-2 font-mono text-xs font-bold hover:-translate-y-0.5 transition-all duration-150"
      >
        {/* X logo */}
        <svg width="13" height="13" viewBox="0 0 1200 1227" fill="white" xmlns="http://www.w3.org/2000/svg">
          <path d="M714.163 519.284L1160.89 0H1055.03L667.137 450.887L357.328 0H0L468.492 681.821L0 1226.37H105.866L515.491 750.218L842.672 1226.37H1200L714.163 519.284ZM569.165 687.828L521.697 619.934L144.011 79.6944H306.615L611.412 515.685L658.88 583.579L1055.08 1150.3H892.476L569.165 687.828Z"/>
        </svg>
        <span>@vinayisactive</span>
      </a>
      <Ports />
    </div>
  )
}

const MOBILE_CALENDAR_DAYS = 15 * 7;

function GithubNode({ data, positionAbsoluteX, positionAbsoluteY }: NodeProps<GithubFlowNode>) {
  // A full year is ~1000px wide; phones get the most recent weeks that fit the card.
  const isMobile = useMediaQuery(MOBILE_QUERY);

  return (
    <div className="relative">
      <CoordinateBadge x={positionAbsoluteX} y={positionAbsoluteY} />

      {/* Floating GitHub pill label above the card — clickable */}
      <a
        href="https://github.com/vinayisactive"
        target="_blank"
        rel="noopener noreferrer"
        className="absolute -top-9 left-0 flex items-center gap-1.5 bg-black text-white float-low px-3 py-1 font-mono text-xs font-bold z-10 hover:-translate-y-0.5 transition-all duration-150"
      >
        <FaGithub size={13} />
        <span>GitHub</span>
      </a>
      <div className="relative bg-white float float-lift p-4 md:p-6 w-[327px] md:w-fit">
        <GitHubCalendar
           username={data.username}
           transformData={isMobile ? (days) => days.slice(-MOBILE_CALENDAR_DAYS) : undefined}
           colorScheme="light"
           blockMargin={4}
           blockSize={14}
           showTotalCount={false}
           showColorLegend={false}
        />
        <Ports />
      </div>
    </div>
  )
}

const nodeTypes: NodeTypes = {
  introduction: IntroductionNode,
  experience: ExperienceNode,
  project: ProjectNode,
  github: GithubNode,
  twitter: TwitterNode,
}

export {
    IntroductionNode, 
    ExperienceNode, 
    ProjectNode,
    GithubNode,
    nodeTypes
}
