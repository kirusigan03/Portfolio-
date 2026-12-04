use crate::types::RecognizedEntities;

const KNOWN_PROJECTS: &[(&str, &str)] = &[
    ("swiftdrop", "swiftdrop"),
    ("zentro", "swiftdrop"),
    ("techmart", "techmart"),
    ("smartjob", "smartjob"),
    ("serani", "serani-ai"),
    ("quizbattle", "quizbattle-2"),
    ("scoreline", "scoreline"),
    ("nextgen", "nextgen"),
    ("inventory", "inventory-management-system"),
    ("waypoint", "farm2route-waypoint"),
    ("farm2route", "farm2route-waypoint"),
    ("portiq", "portiq"),
];

const KNOWN_TECHS: &[(&str, &str)] = &[
    ("java", "Java"),
    ("java-nio", "Java NIO"),
    ("python", "Python"),
    ("javascript", "JavaScript"),
    ("typescript", "TypeScript"),
    ("rust", "Rust"),
    ("webassembly", "WebAssembly"),
    ("c", "C"),
    ("c#", "C# / .NET"),
    ("dotnet", "C# / .NET"),
    ("go", "Go"),
    ("react", "React"),
    ("react-native", "React Native"),
    ("next.js", "Next.js"),
    ("tailwind", "Tailwind CSS"),
    ("redux", "Redux Toolkit"),
    ("vite", "Vite"),
    ("spring-boot", "Spring Boot"),
    ("spring-cloud", "Spring Cloud"),
    ("spring-security", "Spring Security"),
    ("node.js", "Node.js"),
    ("express.js", "Express.js"),
    ("fastapi", "FastAPI"),
    ("expo", "Expo"),
    ("postgresql", "PostgreSQL"),
    ("mysql", "MySQL"),
    ("mongodb", "MongoDB"),
    ("supabase", "Supabase"),
    ("chromadb", "ChromaDB"),
    ("docker", "Docker"),
    ("docker-compose", "Docker Compose"),
    ("github-actions", "GitHub Actions"),
    ("aws", "AWS"),
    ("azure", "Azure"),
    ("vercel", "Vercel"),
    ("cloudflare", "Cloudflare"),
    ("terraform", "Terraform"),
    ("kubernetes", "Kubernetes"),
    ("nginx", "Nginx"),
    ("keycloak", "Keycloak"),
    ("oauth", "OAuth 2.0"),
    ("jwt", "JWT"),
    ("hmac", "HMAC-SHA256"),
    ("webhook", "Webhooks"),
    ("webhooks", "Webhooks"),
    ("kafka", "Apache Kafka"),
    ("rabbitmq", "RabbitMQ"),
    ("eureka", "Eureka"),
    ("api-gateway", "API Gateway"),
    ("rest-api", "REST APIs"),
    ("grpc", "gRPC"),
    ("langchain", "LangChain"),
    ("openai", "OpenAI"),
    ("groq", "Groq"),
    ("stripe", "Stripe"),
    ("mapbox", "Mapbox"),
];

fn push_unique(vec: &mut Vec<String>, val: &str) {
    if !vec.iter().any(|existing| existing == val) {
        vec.push(val.to_string());
    }
}

pub fn recognize_entities(
    resolved_tokens: &[String],
    corrected_terms: Vec<(String, String)>,
) -> RecognizedEntities {
    let mut projects = Vec::new();
    let mut technologies = Vec::new();
    let mut categories = Vec::new();

    for tok in resolved_tokens {
        for &(needle, slug) in KNOWN_PROJECTS {
            if tok == needle {
                push_unique(&mut projects, slug);
            }
        }
        for &(needle, label) in KNOWN_TECHS {
            if tok == needle {
                push_unique(&mut technologies, label);
            }
        }
        match tok.as_str() {
            "devops" | "ci" | "cd" | "cicd" | "docker" | "docker-compose" | "kubernetes"
            | "terraform" | "aws" | "nginx" | "github-actions" => {
                push_unique(&mut categories, "DevOps");
            }
            "backend" | "spring-boot" | "node.js" | "express.js" | "fastapi" | "rest-api" => {
                push_unique(&mut categories, "Backend");
            }
            "frontend" | "react" | "next.js" | "tailwind" | "redux" => {
                push_unique(&mut categories, "Frontend");
            }
            "database" | "databases" | "sql" | "postgresql" | "mysql" | "mongodb" | "supabase" => {
                push_unique(&mut categories, "Databases");
            }
            "chromadb" => {
                push_unique(&mut categories, "Databases");
                push_unique(&mut categories, "AI");
            }
            "mobile" | "android" | "ios" | "react-native" | "expo" => {
                push_unique(&mut categories, "Mobile Applications");
            }
            "networking" | "tcp" | "udp" | "java-nio" | "selector" => {
                push_unique(&mut categories, "Networking");
            }
            "ai" | "llm" | "langchain" | "openai" | "groq" => {
                push_unique(&mut categories, "AI");
            }
            "microservices" | "enterprise" | "keycloak" | "kafka" | "grpc" => {
                push_unique(&mut categories, "Enterprise Applications");
            }
            _ => {}
        }
    }

    RecognizedEntities {
        projects,
        technologies,
        categories,
        corrected_terms,
    }
}
