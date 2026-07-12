# EcoSphere Database Entity-Relationship Diagram (ERD)

## Schema Overview

The database uses PostgreSQL and strictly follows normalization rules. All tables include standard `id` (UUID or Serial primary key), `created_at`, and `updated_at` timestamp columns where applicable.

```mermaid
erDiagram
    USERS ||--o{ DEPARTMENTS : "head of (head_user_id)"
    DEPARTMENTS ||--o{ USERS : "has (department_id)"
    
    DEPARTMENTS ||--o{ SUSTAINABILITY_GOALS : "has"
    DEPARTMENTS ||--o{ CARBON_TRANSACTIONS : "incurs"
    USERS ||--o{ CARBON_TRANSACTIONS : "creates (created_by)"
    
    EMISSION_FACTORS ||--o{ CARBON_TRANSACTIONS : "used in"
    
    CHALLENGES ||--o{ CHALLENGE_PARTICIPATIONS : "has"
    USERS ||--o{ CHALLENGE_PARTICIPATIONS : "participates"
    
    BADGES ||--o{ USER_BADGES : "awarded as"
    USERS ||--o{ USER_BADGES : "earns"
    
    POLICIES ||--o{ POLICY_ACKNOWLEDGEMENTS : "has"
    USERS ||--o{ POLICY_ACKNOWLEDGEMENTS : "acknowledges"
    
    USERS ||--o{ COMPLIANCE_ISSUES : "owns (owner_user_id)"
    USERS ||--o{ COMPLIANCE_ISSUES : "reports (created_by)"
    
    USERS ||--o{ NOTIFICATIONS : "receives"

    USERS {
        uuid id PK
        string name
        string email
        string password_hash
        enum role "Admin, ESG Manager, Employee"
        uuid department_id FK
        enum status "Active, Inactive"
        timestamp created_at
        timestamp updated_at
    }

    DEPARTMENTS {
        uuid id PK
        string name
        string code
        uuid head_user_id FK
        integer employee_count
        enum status "Active, Inactive"
        timestamp created_at
        timestamp updated_at
    }

    EMISSION_FACTORS {
        uuid id PK
        string category
        string unit
        decimal factor_value
        enum status "Active, Inactive"
        timestamp created_at
        timestamp updated_at
    }

    SUSTAINABILITY_GOALS {
        uuid id PK
        uuid department_id FK
        decimal target_emissions
        date target_date
        enum status "Active, Achieved, Failed"
        timestamp created_at
        timestamp updated_at
    }

    CARBON_TRANSACTIONS {
        uuid id PK
        uuid department_id FK
        uuid created_by FK
        string category
        decimal quantity
        uuid emission_factor_id FK
        decimal calculated_emissions
        date transaction_date
        timestamp created_at
        timestamp updated_at
    }

    CHALLENGES {
        uuid id PK
        string title
        string category
        text description
        integer xp
        enum difficulty "Easy, Medium, Hard"
        date deadline
        enum status "Draft, Active, Completed"
        timestamp created_at
        timestamp updated_at
    }

    CHALLENGE_PARTICIPATIONS {
        uuid id PK
        uuid challenge_id FK
        uuid user_id FK
        integer progress
        string proof_url
        enum approval_status "Pending, Approved, Rejected"
        integer xp_awarded
        timestamp completion_date
        timestamp created_at
        timestamp updated_at
    }

    BADGES {
        uuid id PK
        string name
        string description
        string unlock_rule
        string icon
        timestamp created_at
        timestamp updated_at
    }

    USER_BADGES {
        uuid id PK
        uuid user_id FK
        uuid badge_id FK
        timestamp awarded_at
        timestamp created_at
        timestamp updated_at
    }

    POLICIES {
        uuid id PK
        string title
        text content
        string version
        enum status "Draft, Active, Archived"
        timestamp created_at
        timestamp updated_at
    }

    POLICY_ACKNOWLEDGEMENTS {
        uuid id PK
        uuid policy_id FK
        uuid user_id FK
        timestamp acknowledged_at
        enum status "Pending, Completed"
        timestamp created_at
        timestamp updated_at
    }

    COMPLIANCE_ISSUES {
        uuid id PK
        string title
        enum severity "Low, Medium, High, Critical"
        uuid owner_user_id FK
        date due_date
        enum status "Open, In Progress, Resolved, Closed"
        text description
        uuid created_by FK
        timestamp created_at
        timestamp updated_at
    }

    NOTIFICATIONS {
        uuid id PK
        uuid user_id FK
        string title
        text message
        string type
        boolean is_read
        timestamp created_at
    }
```

## Notes
- **Indexes:** Will be added to `email` (users), `department_id` (multiple tables), `status` fields, and `transaction_date` to ensure fast querying for dashboards.
- **Constraints:** Standard foreign key constraints `ON DELETE CASCADE` or `SET NULL` as appropriate, uniqueness on `email`, `department code`.
