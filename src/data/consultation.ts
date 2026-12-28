export const consultationData = {
  hero: {
    title: 'Strategic Technology Consultancy',
    subtitle: 'Most businesses know AI and automation can transform their operations. Few have someone who can make it actually work.',
    statement: 'I build working systems that deliver measurable outcomes - not slide decks, not proof-of-concepts that never ship. From intelligent automation that recovers six-figure revenue to measurement frameworks that drive real decisions, I deliver solutions that justify their investment within months.',
  },
  idealClients: {
    title: 'Who I Work With',
    profiles: [
      {
        label: 'Scaling businesses',
        description: 'needing AI and automation to reduce operational overhead and unlock growth without proportionally increasing headcount',
      },
      {
        label: 'Marketing and media teams',
        description: 'requiring enterprise-grade analytics, server-side tracking, and measurement frameworks that stand up to scrutiny',
      },
      {
        label: 'Agencies and consultancies',
        description: 'looking for a technical partner to architect and deliver complex client solutions across AI, data, and digital platforms',
      },
      {
        label: 'Organisations at an inflection point',
        description: 'where the cost of inaction on AI adoption is becoming a competitive risk',
      },
    ],
  },
  services: {
    title: 'What I Deliver',
    pillars: [
      {
        name: 'AI & Intelligent Automation',
        description: 'Systems that reduce manual work by 70-90% and recover revenue you did not know you were losing.',
        outcomes: [
          'Workflow automation that replaces hours of manual coordination with intelligent orchestration',
          'RAG knowledge systems that give teams instant access to institutional knowledge',
          'AI agent development for customer service, data processing, and task automation',
          'Enterprise AI migration with staff training and ongoing support',
        ],
      },
      {
        name: 'Analytics & Measurement',
        description: 'Measurement frameworks that drive real decisions, not dashboards that gather dust.',
        outcomes: [
          'GA4 enterprise implementations with custom reporting and conversion optimisation',
          'Server-side tagging (sGTM, Meta CAPI) for accurate attribution in a cookieless world',
          'Advanced measurement planning with KPI mapping and implementation',
          'Business intelligence dashboards with real-time performance monitoring',
        ],
      },
      {
        name: 'AI Coding Assistants & Team Upskilling',
        description: 'Get your team productive with AI coding assistants, personal AI workflows, and structured knowledge systems.',
        outcomes: [
          'Claude Code, Codex, and Gemini CLI setup with team-wide best practices and conventions',
          'Hands-on training for developers adopting AI-assisted development workflows',
          'Personal and professional productivity systems using Claude and AI assistants',
          'Custom knowledge management and Life OS architectures built on AI-native tooling',
        ],
      },
      {
        name: 'Digital Products & Web Applications',
        description: 'Production-grade digital products built for performance, shipped fast, and validated with data.',
        outcomes: [
          'SaaS platforms and consumer-facing web applications on modern cloud infrastructure',
          'Data pipeline architecture for scalable collection and processing',
          'Rapid prototyping with evidence-based iteration',
          'Full-stack development on Cloudflare Workers, React, and Node.js',
        ],
      },
    ],
  },
  performanceNote: {
    title: 'Performance media, by arrangement',
    paragraph: 'Through an agency partnership I also run paid search and social for a small number of advertisers. I take these on where measurement and media need to be one job.',
  },
  engagementModels: {
    title: 'How We Work Together',
    intro: 'Every engagement starts with a discovery conversation to understand your situation, objectives, and constraints. From there, we agree on the right model for your needs.',
    models: [
      {
        name: 'Strategic Advisory',
        description: 'Ongoing access to senior technical guidance without the overhead of a full-time hire. Ideal for leadership teams navigating AI adoption, technology decisions, or digital transformation.',
        details: 'Regular strategy sessions, architecture reviews, and on-call advisory. I integrate with your leadership rhythm - board meetings, planning cycles, and key decision points.',
      },
      {
        name: 'Project-Based',
        description: 'Defined scope, clear deliverables, phased execution. Each engagement follows a structured approach: diagnostic, planning, build, and handover with documentation and training.',
        details: 'Projects begin with a paid diagnostic phase that produces a roadmap and go/no-go recommendation. No surprises, no scope creep - just a clear path from problem to working solution.',
      },
      {
        name: 'Embedded / Fractional',
        description: 'Part-time technical leadership embedded within your team. The strategic capability of a senior technology hire at a fraction of the cost, starting in days rather than months.',
        details: 'I work alongside your team 1-3 days per week, owning outcomes across architecture decisions, team development, and hands-on delivery. Includes structured knowledge transfer so your team grows with each engagement.',
      },
    ],
  },
  caseStudy: {
    headline: '75% less administrative time. An estimated AUD 285,000 in staff time saved.',
    title: 'Transforming Advertising Agency Operations Through Intelligent Automation',
    context: 'I built this while employed at the agency, before consulting independently. The savings are internal estimates, calculated from the hours the automations replaced.',
    client: {
      type: 'Global advertising agency (in-house role)',
      team: '150+ creative and account management professionals',
      challenge: 'Manual campaign workflows causing delays, errors, and team burnout',
    },
    challenge: {
      title: 'The Challenge',
      description: 'A leading advertising agency was struggling with complex, manual project workflows that involved multiple stakeholders, tight deadlines, and extensive documentation requirements. Creative teams were losing time to administrative tasks that should have gone into strategic creative work.',
      painPoints: [
        'Slow, manual project briefing for every campaign',
        'Inconsistent data entry across finance, creative, and client management systems',
        'No real-time visibility into project status or resource allocation',
        'Billable hours lost to internal administration',
        'High stress levels and overtime due to manual coordination tasks',
      ],
    },
    solution: {
      title: 'The Solution',
      description: 'I designed and implemented a comprehensive automation ecosystem centred around Asana as the primary workflow engine, with intelligent integrations across their entire technology stack.',
      components: [
        {
          name: 'Intelligent Project Initiation',
          description: 'Automated Asana project creation from client briefs with smart task assignment based on team availability and expertise',
        },
        {
          name: 'Financial System Integration',
          description: 'Custom API integrations connecting Asana to accounting software for automatic time tracking, expense allocation, and invoice generation',
        },
        {
          name: 'Real-Time Analytics Dashboard',
          description: 'Executive dashboard providing live insights into project profitability, team utilisation, and revenue pipeline',
        },
        {
          name: 'Smart Resource Management',
          description: 'AI-powered resource allocation system that prevents overbooking and optimises team capacity across projects',
        },
        {
          name: 'Automated Reporting',
          description: 'Weekly stakeholder reports automatically generated from Asana data with key performance metrics and alerts',
        },
      ],
    },
    results: {
      title: 'The Results',
      description: 'What the automations changed for the agency:',
      metrics: [
        {
          metric: 'Administrative Time Reduction',
          value: '75%',
          description: 'Estimated from the manual hours the automations replaced',
        },
        {
          metric: 'Estimated Value of Time Saved',
          value: 'AUD 285,000',
          description: 'Internal hours saved, valued at the rates they would otherwise be billed at',
        },
        {
          metric: 'Executive Visibility',
          value: 'Real-time',
          description: 'Leadership gained instant access to project status and profitability data',
        },
      ],
    },
    technologies: {
      title: 'Technology Stack',
      items: [
        'Asana API for workflow automation',
        'Python scripts for data processing and integration',
        'REST API integrations with finance and CRM systems',
        'Cloudflare Workers Functions for serverless automation',
        'Power BI for executive dashboard and reporting',
        'Zapier for rapid prototyping and non-technical integrations',
      ],
    },
  },
  faq: {
    title: 'Frequently Asked Questions',
    items: [
    {
      question: 'What services do you offer?',
      answer: 'I deliver AI and intelligent automation, analytics and measurement frameworks, AI coding assistant setup and team upskilling, and digital product development. Each engagement is tailored to the specific needs of the business rather than following a one-size-fits-all approach.',
    },
    {
      question: 'How do engagements typically work?',
      answer: 'Every engagement starts with a discovery conversation to understand your situation, objectives, and constraints. From there, we agree on the right model: strategic advisory for ongoing guidance, project-based for defined deliverables, or embedded/fractional for part-time technical leadership within your team.',
    },
    {
      question: 'Do you work remotely or only in Perth?',
      answer: 'I am based in Perth, Australia, and work with clients both locally and remotely. Most advisory and project-based engagements are delivered remotely, while embedded/fractional roles can include on-site days depending on location and requirements.',
    },
    {
      question: 'What industries do you work with?',
      answer: 'I work across a range of industries including digital agencies, marketing teams, scaling businesses, and organisations navigating AI adoption. Past engagements have spanned WA government, advertising, media, wildlife conservation, SaaS, and enterprise operations.',
    },
    {
      question: 'What results can I expect?',
      answer: 'Results vary by engagement. In a previous in-house agency role, automations I built cut administrative time by 75% and saved an estimated AUD 285,000 in staff time. Every engagement is structured around clear, quantifiable goals agreed upfront.',
    },
    {
      question: 'How do I get started?',
      answer: 'The easiest way to start is by booking a complimentary 30-minute discovery call. You will leave with actionable recommendations for your situation, regardless of whether we work together. Alternatively, you can send a message through the contact form.',
    },
  ]},
  qualityGuarantee: {
    title: 'Quality Guarantee',
    paragraph: 'Every engagement is backed by my commitment to excellence. If the delivered solution does not meet the agreed specifications or your satisfaction, I will work to resolve any issues at no additional cost.',
  },
};
