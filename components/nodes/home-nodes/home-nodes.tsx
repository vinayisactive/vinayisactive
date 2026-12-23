"use client"

import { Handle, NodeTypes, Position, type HandleProps, type Node, type NodeProps } from "@xyflow/react"
import Image, { type StaticImageData } from "next/image"
import pfp from '@/public/pfp.jpeg'
import Link from "next/link"
import { GitHubCalendar } from "react-github-calendar"
import { FaGithub } from "react-icons/fa"
import { useEffect, useId, useRef, useState } from "react"
import { COMPACT_QUERY, useMediaQuery } from "@/hooks/use-media-query"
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
 * or, on phones and tablets, down (or up) a column: centre ports give a straight line.
 */
function Ports() {
  return (
    <>
      <Port id="in" type="target" position={Position.Left} />
      <Port id="out" type="source" position={Position.Right} />
      <Port id="prev" type="target" position={Position.Top} />
      <Port id="next" type="source" position={Position.Bottom} />
      <Port id="under" type="target" position={Position.Bottom} />
    </>
  );
}

function IntroductionNode({ positionAbsoluteX, positionAbsoluteY }: NodeProps<IntroductionFlowNode>) {
  return (
    <div className="relative">
      <CoordinateBadge x={positionAbsoluteX} y={positionAbsoluteY} />
      <div className="relative bg-white float float-lift overflow-hidden flex flex-col w-[580px]">

        {/* Content */}
        <div className="flex flex-row">

          {/* Left: text */}
          <div className="flex-1 flex flex-col justify-center p-8 gap-3">
            <h1 className="font-mono text-lg font-black text-black leading-snug">
              I&apos;m Vinay Chaudhary, Backend Engineer &amp; Systems Thinker.
            </h1>
            <p className="font-mono text-sm text-gray-500 leading-relaxed">
              I build scalable backends, obsess over clean data models, and re-architect legacy systems for clarity and scale. When I&apos;m not shipping code, I&apos;m collecting keycaps and reading about databases. Based in India.
            </p>
          </div>

          {/* Right: photo 30% */}
          <div className="shrink-0 w-[30%]">
            <div className="relative w-full h-full min-h-[200px]">
              <Image src={pfp} alt="Vinay" fill loading="eager" sizes="174px" className="object-cover object-center" />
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
    <div className="relative w-[480px] bg-white float float-lift p-6">
      <CoordinateBadge x={positionAbsoluteX} y={positionAbsoluteY} />
      <ExperienceContent data={data} />
      <Ports />
    </div>
  )
}

function ExperienceContent({ data }: { data: ExperienceNodeData }) {
  return (
    <>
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
    </>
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
  const isCompact = useMediaQuery(COMPACT_QUERY);

  return (
    <div className={`relative ${isCompact ? "flex w-[170px] justify-center" : ""}`}>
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

const COMPACT_CALENDAR_DAYS = 9 * 7;

function GithubNode({ data, positionAbsoluteX, positionAbsoluteY }: NodeProps<GithubFlowNode>) {
  // A full year is ~1000px wide; phones and tablets get the most recent weeks that fit their column.
  const isCompact = useMediaQuery(COMPACT_QUERY);

  return (
    // On compact screens the pill sits inside the node, so fitting the view never crops it.
    <div className={`relative ${isCompact ? "pt-9" : ""}`}>
      <CoordinateBadge x={positionAbsoluteX} y={positionAbsoluteY} />

      {/* Floating GitHub pill label above the card — clickable */}
      <a
        href="https://github.com/vinayisactive"
        target="_blank"
        rel="noopener noreferrer"
        className={`absolute ${isCompact ? "top-0" : "-top-9"} left-0 flex items-center gap-1.5 bg-black text-white float-low px-3 py-1 font-mono text-xs font-bold z-10 hover:-translate-y-0.5 transition-all duration-150`}
      >
        <FaGithub size={13} />
        <span>GitHub</span>
      </a>
      <div className={`relative bg-white float float-lift ${isCompact ? "w-[170px] p-3" : "w-fit p-6"}`}>
        <GitHubCalendar
           username={data.username}
           transformData={isCompact ? (days) => days.slice(-COMPACT_CALENDAR_DAYS) : undefined}
           colorScheme="light"
           blockMargin={isCompact ? 3 : 4}
           blockSize={isCompact ? 11 : 14}
           fontSize={isCompact ? 11 : 14}
           showTotalCount={false}
           showColorLegend={false}
        />
        <Ports />
      </div>
    </div>
  )
}

/* ── Compact cards (phones and tablets): the headline only, details open in a sheet ── */

function IntroCompactNode({ positionAbsoluteX, positionAbsoluteY }: NodeProps<IntroductionFlowNode>) {
  return (
    <div className="relative w-[400px] bg-white float p-4">
      <CoordinateBadge x={positionAbsoluteX} y={positionAbsoluteY} />
      <div className="flex items-center gap-4">
        <Image src={pfp} alt="Vinay" loading="eager" sizes="96px" className="h-24 w-24 shrink-0 rounded-xl object-cover" />
        <h1 className="font-mono text-lg font-black text-black leading-snug">
          I&apos;m Vinay Chaudhary, Backend Engineer &amp; Systems Thinker.
        </h1>
      </div>
      <p className="mt-3 font-mono text-sm text-gray-600 leading-relaxed">
        I build scalable backends, obsess over clean data models, and re-architect legacy systems for clarity and scale. When I&apos;m not shipping code, I&apos;m collecting keycaps and reading about databases. Based in India.
      </p>
      {/* Set off the column centres of home-nodes-config.ts, so these lines come out wavy. */}
      <Port id="x" type="source" position={Position.Top} className="left-[140px]!" />
      <Port id="github" type="source" position={Position.Top} className="left-[260px]!" />
      <Port id="projects" type="source" position={Position.Bottom} className="left-[150px]!" />
      <Port id="experience" type="source" position={Position.Bottom} className="left-[250px]!" />
    </div>
  )
}

function JobNode({ data, positionAbsoluteX, positionAbsoluteY }: NodeProps<ExperienceFlowNode>) {
  const logo = typeof data.media === 'string' ? data.media : data.media?.src;

  return (
    <div className="relative w-[190px] bg-white float">
      <CoordinateBadge x={positionAbsoluteX} y={positionAbsoluteY} />
      <button type="button" aria-haspopup="dialog" className="flex w-full items-center gap-2 p-2.5 text-left cursor-pointer">
        {logo ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={logo} alt="" width={32} height={32} className="h-8 w-8 shrink-0 rounded-lg object-contain" />
        ) : (
          <span aria-hidden="true" className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-black text-base font-black text-white">
            {data.company[0]}
          </span>
        )}
        <span className="min-w-0">
          <span className="block truncate text-sm font-black uppercase tracking-tight text-black">{data.company.replace(/ (Softwares )?\(TG3\)| Softwares/, "")}</span>
          <span className="block truncate font-mono text-[11px] font-bold text-black">{data.role}</span>
          <span className="flex items-center gap-1.5 text-[11px] text-gray-500 tabular-nums">
            {data.period.endsWith("Now") && <span className="h-2 w-2 rounded-full bg-green-500" />}
            {data.period}
          </span>
        </span>
      </button>
      <Ports />
    </div>
  )
}

function ProjectCompactNode({ data, positionAbsoluteX, positionAbsoluteY }: NodeProps<ProjectFlowNode>) {
  return (
    <div className="relative w-[170px] bg-white float">
      <CoordinateBadge x={positionAbsoluteX} y={positionAbsoluteY} />
      <button type="button" aria-haspopup="dialog" className="block w-full p-2.5 text-left cursor-pointer">
        <span className="relative mb-2 block h-24 w-full overflow-hidden rounded-lg bg-neutral-100">
          <Image src={data.media} fill sizes="170px" alt="" className="object-cover" />
        </span>
        <span className="block truncate font-mono text-[13px] text-black">{data.title}</span>
      </button>
      <Ports />
      <Port id="wave-prev" type="target" position={Position.Top} className="left-[30%]!" />
      <Port id="wave-next" type="source" position={Position.Bottom} className="left-[70%]!" />
    </div>
  )
}

/** The full text behind a compact card, at normal reading size. */
function DetailSheet({ node, onClose }: { node: Node; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    if (!ref.current?.open) ref.current?.showModal();
  }, []);

  const job = node.type === "job" ? node.data as ExperienceNodeData : null;
  const project = node.type === "projectCompact" ? node.data as ProjectNodeData : null;

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      // A tap on the dimmed backdrop lands on the dialog element itself.
      onClick={(event) => event.target === event.currentTarget && ref.current?.close()}
      aria-label={job?.company ?? project?.title}
      className="sheet fixed inset-x-0 bottom-0 top-auto m-auto mb-0 w-full max-w-xl max-h-[85dvh] overflow-y-auto rounded-t-2xl bg-white p-0"
    >
      <div className="p-5">
        <div className="mb-3 flex justify-end">
          <button type="button" onClick={() => ref.current?.close()} className="rounded-lg border border-black/15 px-3 py-1 font-mono text-xs font-bold text-black cursor-pointer">
            Close
          </button>
        </div>
        {job && <ExperienceContent data={job} />}
        {project && (
          <>
            <div className="relative mb-4 h-48 w-full overflow-hidden rounded-lg border border-(--hairline)">
              <Image src={project.media} fill sizes="(width < 36rem) 100vw, 536px" alt="" className="object-cover" />
            </div>
            <h3 className="font-mono text-xl text-black">{project.title}</h3>
            <span className="rounded bg-blue-700 px-1.5 py-0.5 font-mono text-xs text-white">{project.tag}</span>
            <p className="my-4 text-black leading-relaxed">{project.description}</p>
            <Link href={project.link} target="_blank" className="inline-block rounded-lg bg-black px-4 py-2 font-mono text-sm font-bold text-white">
              Live
            </Link>
          </>
        )}
      </div>
    </dialog>
  )
}

const nodeTypes: NodeTypes = {
  introCompact: IntroCompactNode,
  job: JobNode,
  projectCompact: ProjectCompactNode,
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
    DetailSheet,
    nodeTypes
}
