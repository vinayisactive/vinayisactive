"use client";

import type { Node, Edge } from "@xyflow/react";
import fwl from "@/public/fwl.png";
import uchs from "@/public/uchs.png";
import vitrifyLogo from "@/public/vitrify.jpg";

const bracketsLogo = "/brackets.svg";

export const nodeData = {
  intro: { label: "Me" },
  exp1: {
    company: "Flinque (TG3)",
    role: "Backend Engineer",
    period: "Dec 2025 – Jun 2026",
    details: [
      "Structured and architected the backend for an influencer marketing SaaS platform, building a scalable multi-tenant system from scratch to production.",
      "Developed real-time data pipelines for scraping, ingestion, and syncing via external services to keep data continuously updated.",
      "Developed internal marketing tools for drip campaigns, and utm trackings, enabling the marketing team to run targeted campaigns and track their performance effectively.",
       "Automated workflows using cron jobs and background processes, improving reliability and reducing manual intervention.",
      "Integrated payment systems and subscription flows, aligning backend logic with the product’s revenue model.",
      "Built an internal CMS/admin system to manage, monitor, and operate the platform efficiently.",
    ],
    media: null,
  },
  exp2: {
    company: "Vitrify Softwares (TG3)",
    role: "Full Stack Engineer",
    period: "Apr 2025 – Jun 2026",
    details: [
      "Took ownership of the backend and rebuilt it from the ground up with a clean, modular architecture that actually scales.",
      "Engineered core modules like billing and medical treatment workflows powering a live healthcare product used in IVF clinics.",
      "Led and shipped a complete ART bank management system for Donor banks.",
      "Plugged in marketing and tracking systems directly into the software, bridging the gap between Doctors and Patients.",
      "Worked closely with doctors, turning raw feedback into practical features that improved the product in meaningful ways.",
  ],
    media: vitrifyLogo
  },
  exp3: {
    company: "Brackets",
    role: "AI Engineer",
    period: "Jun 2026 – Now",
    details: [
      "Working on logistics platform features by processing third-party telematics data and implementing business logic for trip route visualization, stop detection, fuel events, and trip cost breakdowns",
      "Implemented a payroll module that syncs with trips to automate payroll calculations",
      "Designed analytics dashboards for mileage trends, ownership costs, and fleet performance metrics."
    ],
    media: bracketsLogo
  },
  proj1: {
    title: "Formwavelabs",
    tag: "Productivity / Utility",
    media: fwl,
    link: "http://formwavelabs.vercel.app",
    description: "FormWaveLabs lets you build multi-step forms with themes and enhanced design control"
  },
  proj2: {
    title: "useCustomHookSpace",
    tag: "DX (Developer Experience)",
    media: uchs,
    link: "https://usecustomhookspace.vercel.app",
    description: "A collection of ready-to-use React hooks and utilities to supercharge your development workflow."
  },
  github: {
    username: "vinayisactive"
  }
};

// A left-to-right workflow. Job cards share one top edge; their different heights give the lines a curve; projects feed into GitHub.
export const desktopNodes: Node[] = [
  {
    id: "1",
    type: "introduction",
    position: { x: 0, y: 80 },
    data: nodeData.intro,
  },
  {
    id: "twitter",
    type: "twitter",
    position: { x: 740, y: -330 },
    data: {},
  },
  {
    id: "e2",
    type: "experience",
    position: { x: 740, y: -208 },
    data: nodeData.exp2,
  },
  {
    id: "e1",
    type: "experience",
    position: { x: 1320, y: -208 },
    data: nodeData.exp1,
  },
  {
    id: "e3",
    type: "experience",
    position: { x: 1900, y: -208 },
    data: nodeData.exp3,
  },
  {
    id: "4",
    type: "project",
    position: { x: 740, y: 400 },
    data: nodeData.proj1,
  },
  {
    id: "5",
    type: "project",
    position: { x: 740, y: 700 },
    data: nodeData.proj2,
  },
  {
    id: "git",
    type: "github",
    position: { x: 1200, y: 573 },
    data: nodeData.github,
  },
];

export const desktopEdges: Edge[] = [
  { id: "1-twitter", source: "1", sourceHandle: "out", target: "twitter", targetHandle: "in", type: "grow", data: { step: 0 } },
  { id: "1-e2", source: "1", sourceHandle: "out", target: "e2", targetHandle: "in", type: "grow", data: { step: 0 } },
  { id: "e2-e1", source: "e2", sourceHandle: "out", target: "e1", targetHandle: "in", type: "grow", data: { step: 1 } },
  { id: "e1-e3", source: "e1", sourceHandle: "out", target: "e3", targetHandle: "in", type: "grow", data: { step: 2, live: true } },
  { id: "1-4", source: "1", sourceHandle: "out", target: "4", targetHandle: "in", type: "grow", data: { step: 0 } },
  { id: "1-5", source: "1", sourceHandle: "out", target: "5", targetHandle: "in", type: "grow", data: { step: 0 } },
  { id: "4-git", source: "4", sourceHandle: "out", target: "git", targetHandle: "in", type: "grow", data: { step: 1 } },
  { id: "5-git", source: "5", sourceHandle: "out", target: "git", targetHandle: "in", type: "grow", data: { step: 1 } },
];

// Single 327px column: fits a 375px phone at 100% zoom with 24px gutters.
export const mobileNodes: Node[] = [
  {
    id: "1",
    type: "introduction",
    position: { x: 0, y: 0 },
    data: nodeData.intro,
  },
  {
    id: "twitter",
    type: "twitter",
    position: { x: 91, y: 477 },
    data: {},
  },
  {
    id: "git",
    type: "github",
    position: { x: 0, y: 611 },
    data: nodeData.github,
  },
  {
    id: "e3",
    type: "experience",
    position: { x: 0, y: 863 },
    data: nodeData.exp3,
  },
  {
    id: "e1",
    type: "experience",
    position: { x: 0, y: 1362 },
    data: nodeData.exp1,
  },
  {
    id: "e2",
    type: "experience",
    position: { x: 0, y: 2159 },
    data: nodeData.exp2,
  },
  {
    id: "4",
    type: "project",
    position: { x: 0, y: 2884 },
    data: nodeData.proj1,
  },
  {
    id: "5",
    type: "project",
    position: { x: 87, y: 3190 },
    data: nodeData.proj2,
  },
];

export const mobileEdges: Edge[] = [
  { id: "1-twitter", source: "1", sourceHandle: "next", target: "twitter", targetHandle: "prev", type: "grow", data: { step: 0 } },
  { id: "twitter-git", source: "twitter", sourceHandle: "next", target: "git", targetHandle: "prev", type: "grow", data: { step: 1 } },
  { id: "git-e3", source: "git", sourceHandle: "next", target: "e3", targetHandle: "prev", type: "grow", data: { step: 2, live: true } },
  { id: "e3-e1", source: "e3", sourceHandle: "next", target: "e1", targetHandle: "prev", type: "grow", data: { step: 3 } },
  { id: "e1-e2", source: "e1", sourceHandle: "next", target: "e2", targetHandle: "prev", type: "grow", data: { step: 4 } },
  { id: "e2-4", source: "e2", sourceHandle: "next", target: "4", targetHandle: "prev", type: "grow", data: { step: 5 } },
  { id: "4-5", source: "4", sourceHandle: "next", target: "5", targetHandle: "prev", type: "grow", data: { step: 6 } },
];
