// Descriptions are split into sentences: the first is the lead, the rest render as bullets.
export const jobs = [
    {
        title: 'Senior Software Engineer',
        company: 'Slalom Build',
        type: 'Full-time',
        location: 'Monterrey, Nuevo León, México',
        startDate: '2024-12',
        endDate: 'Present',
        description: 'Build and maintain the API and services behind an LLM-based decision-support platform running in production for an automotive client, with Python, FastAPI, MongoDB and GCP. Designed config-driven business rules that decide what gets automated and what goes to human review, changeable without a deploy and auditable through logs and traces. Built ground-truth datasets and ran regression experiments in Arize Phoenix to guide prompt changes. Added guardrails that catch hallucinated output before it reaches a decision. Hardened the platform with OIDC authentication to MongoDB Atlas, Redis caching, load testing, and Playwright API tests on GitHub Actions. Built internal tools that let product managers simulate the impact of rule changes. For an energy client, built full-stack features end to end with .NET 8, Blazor and Azure, applying SOLID principles and clean architecture in backend services. Took part in code reviews and sprint delivery within a Scrum team.',
        technologies: ['Python', 'FastAPI', 'MongoDB', 'GCP', 'BigQuery', 'Vertex AI', 'Apigee', 'Arize Phoenix', 'LLM Evaluation', 'Guardrails', 'Redis', 'Playwright', 'GitHub Actions', '.NET 8', 'Blazor', 'Azure', 'SOLID Principles', 'Scrum', 'CI/CD']
    },
    {
        title: 'Software Engineer',
        company: 'Infosys Mexico',
        type: 'Full-time',
        location: 'Hybrid',
        startDate: '2024-02',
        endDate: '2024-12',
        description: 'Designed and built REST APIs and microservices with ASP.NET Core. Migrated legacy MuleSoft integrations to .NET services. Managed CI/CD releases across environments with Octopus Deploy.',
        technologies: ['ASP.NET Core', '.NET', 'REST APIs', 'Microservices', 'MuleSoft', 'Octopus Deploy', 'CI/CD', 'Scrum', 'GitHub', 'GitHub Actions']
    },
    {
        title: 'Full Stack Software Developer',
        company: 'KEMET Yageo Company',
        type: 'Full-time',
        location: 'Hybrid',
        startDate: '2023-05',
        endDate: '2024-02',
        description: 'Built and maintained REST APIs in C#/.NET with Entity Framework, within a microservices architecture and following Domain-Driven Design. Developed responsive front ends in Vue 3 and tuned SQL Server queries to speed up data retrieval.',
        technologies: ['C#', '.NET', 'Entity Framework', 'Vue 3', 'SQL Server', 'REST APIs', 'Microservices', 'Domain-Driven Design', 'Azure', 'Azure Functions', 'Azure DevOps', 'Docker', 'Scrum']
    },
    {
        title: 'Jr. Full Stack Software Developer',
        company: 'HACSYS de México',
        type: 'Full-time',
        location: 'Hybrid',
        startDate: '2021-06',
        endDate: '2023-06',
        description: 'Built web applications end to end: Vue.js front ends, .NET and Node.js/Express back ends, SQL Server databases. Gathered requirements directly with clients and turned them into delivered features.',
        technologies: ['Vue.js', 'Quasar', '.NET', 'Node.js', 'Express', 'SQL Server', 'Azure', 'Scrum', 'GitHub']
    }
]
