# Future Database Schema (Not Implemented)

> Proposed tables for a future PostgreSQL backend. **Nothing here is created or
> used by the MVP.** Column types are indicative. Keep the shapes aligned with
> `src/types/index.ts`.

## drivers
| column      | type        | notes                  |
|-------------|-------------|------------------------|
| id          | uuid (pk)   |                        |
| name        | text        |                        |
| license_id  | text        | employee / license ref |

## buses
| column       | type      | notes |
|--------------|-----------|-------|
| id           | uuid (pk) |       |
| code         | text      | e.g. BUS-12 |
| plate_number | text      |       |
| capacity     | int       |       |

## routes
| column   | type      | notes |
|----------|-----------|-------|
| id       | uuid (pk) |       |
| name     | text      |       |
| status   | text      | not_started \| in_progress \| completed |

## stops
| column   | type      | notes |
|----------|-----------|-------|
| id       | uuid (pk) |       |
| route_id | uuid (fk) | -> routes.id |
| name     | text      |       |
| order    | int       | position along route |

## students
| column           | type      | notes |
|------------------|-----------|-------|
| id               | uuid (pk) |       |
| name             | text      |       |
| assigned_stop_id | uuid (fk) | -> stops.id |

## trips
| column                   | type        | notes |
|--------------------------|-------------|-------|
| id                       | uuid (pk)   |       |
| route_id                 | uuid (fk)   |       |
| bus_id                   | uuid (fk)   |       |
| driver_id                | uuid (fk)   |       |
| state                    | text        | not_started \| in_progress \| end_requested \| completed |
| started_at               | timestamptz |       |
| completed_at             | timestamptz |       |
| last_verification_result | text        | clear \| mismatch \| camera_risk |

## attendance_events
| column      | type        | notes |
|-------------|-------------|-------|
| id          | uuid (pk)   |       |
| trip_id     | uuid (fk)   |       |
| student_id  | uuid (fk)   |       |
| type        | text        | check_in \| check_out |
| created_at  | timestamptz |       |

## camera_scan_results
| column      | type        | notes |
|-------------|-------------|-------|
| id          | uuid (pk)   |       |
| trip_id     | uuid (fk)   |       |
| camera_angle| text        |       |
| finding     | text        | empty \| possible_occupant \| suspicious_object |
| confidence  | numeric     | nullable |
| created_at  | timestamptz |       |

## alerts
| column          | type        | notes |
|-----------------|-------------|-------|
| id              | uuid (pk)   |       |
| trip_id         | uuid (fk)   |       |
| type            | text        | rear_verification_missing \| attendance_mismatch \| camera_possible_occupant |
| severity        | text        | warning \| critical |
| reason          | text        |       |
| required_action | text        |       |
| status          | text        | active \| resolved |
| created_at      | timestamptz |       |
| resolved_at     | timestamptz | nullable |

## audit_logs
| column     | type        | notes |
|------------|-------------|-------|
| id         | uuid (pk)   |       |
| trip_id    | uuid (fk)   |       |
| type       | text        | trip_started \| student_checked_in \| ... \| trip_completed |
| message    | text        |       |
| created_at | timestamptz | append-only — see TODO_BACKEND.md |
