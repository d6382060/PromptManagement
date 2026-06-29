# Prompt Management API

Spring Boot backend for the prompt management Chrome extension.

## Stack

* Java 17
* Spring Boot 3.x
* MySQL
* MyBatis Plus

## Local Database

Create the schema with:

```bash
mysql -u root -p < src/main/resources/db/schema.sql
```

Then update `src/main/resources/application.yml` if your MySQL username, password, host, or port differs.
You can also override connection settings with environment variables:

```bash
MYSQL_URL=jdbc:mysql://localhost:3306/promt_management
MYSQL_USERNAME=root
MYSQL_PASSWORD=your_password
```

## Run

```bash
mvn spring-boot:run
```

Health check:

```bash
curl http://localhost:8080/api/health
```

## Verify

```bash
mvn test
```

## Design

The original `1.md` describes a generic document storage model. The implemented MVP uses the current frontend domain model instead:

```text
prompts
prompt_versions
model_variants
tags
prompt_tags
```

See `docs/database-design.md` for the detailed review and schema rationale.
