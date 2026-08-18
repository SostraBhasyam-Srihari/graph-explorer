// ==============================
// Constraints
// ==============================

CREATE CONSTRAINT team_id IF NOT EXISTS
FOR (t:Team)
REQUIRE t.id IS UNIQUE;

CREATE CONSTRAINT application_id IF NOT EXISTS
FOR (a:Application)
REQUIRE a.id IS UNIQUE;

CREATE CONSTRAINT service_id IF NOT EXISTS
FOR (s:Service)
REQUIRE s.id IS UNIQUE;

CREATE CONSTRAINT database_id IF NOT EXISTS
FOR (d:Database)
REQUIRE d.id IS UNIQUE;

CREATE CONSTRAINT external_api_id IF NOT EXISTS
FOR (e:ExternalAPI)
REQUIRE e.id IS UNIQUE;



// ==============================
// Teams
// ==============================

MERGE (t1:Team {id: 'TEAM-PAYMENTS'})
SET t1.name = 'Payments Engineering';

MERGE (t2:Team {id: 'TEAM-IDENTITY'})
SET t2.name = 'Identity Engineering';

MERGE (t3:Team {id: 'TEAM-COMMERCE'})
SET t3.name = 'Commerce Engineering';

MERGE (t4:Team {id: 'TEAM-PLATFORM'})
SET t4.name = 'Platform Engineering';



// ==============================
// Applications
// ==============================

MERGE (a1:Application {id: 'APP-PAYMENTS'})
SET a1.name = 'Payment Platform',
    a1.description = 'Handles customer payment processing',
    a1.criticality = 'HIGH',
    a1.environment = 'PRODUCTION';

MERGE (a2:Application {id: 'APP-CUSTOMER'})
SET a2.name = 'Customer Portal',
    a2.description = 'Customer account and profile management',
    a2.criticality = 'HIGH',
    a2.environment = 'PRODUCTION';

MERGE (a3:Application {id: 'APP-ORDERS'})
SET a3.name = 'Order Management',
    a3.description = 'Manages customer orders and fulfillment',
    a3.criticality = 'HIGH',
    a3.environment = 'PRODUCTION';


// ==============================
// Services
// ==============================

MERGE (s1:Service {id: 'SVC-PAYMENT'})
SET s1.name = 'Payment Service',
    s1.version = '2.4.1',
    s1.type = 'BACKEND',
    s1.status = 'ACTIVE';

MERGE (s2:Service {id: 'SVC-AUTH'})
SET s2.name = 'Authentication Service',
    s2.version = '3.1.0',
    s2.type = 'BACKEND',
    s2.status = 'ACTIVE';

MERGE (s3:Service {id: 'SVC-CUSTOMER'})
SET s3.name = 'Customer Service',
    s3.version = '2.8.0',
    s3.type = 'BACKEND',
    s3.status = 'ACTIVE';

MERGE (s4:Service {id: 'SVC-ORDER'})
SET s4.name = 'Order Service',
    s4.version = '4.2.0',
    s4.type = 'BACKEND',
    s4.status = 'ACTIVE';

MERGE (s5:Service {id: 'SVC-NOTIFICATION'})
SET s5.name = 'Notification Service',
    s5.version = '1.9.2',
    s5.type = 'BACKEND',
    s5.status = 'ACTIVE';

MERGE (s6:Service {id: 'SVC-GATEWAY'})
SET s6.name = 'API Gateway',
    s6.version = '5.0.0',
    s6.type = 'GATEWAY',
    s6.status = 'ACTIVE';



// ==============================
// Databases
// ==============================

MERGE (d1:Database {id: 'DB-PAYMENTS'})
SET d1.name = 'Payments Database',
    d1.engine = 'POSTGRESQL',
    d1.environment = 'PRODUCTION';

MERGE (d2:Database {id: 'DB-CUSTOMER'})
SET d2.name = 'Customer Database',
    d2.engine = 'POSTGRESQL',
    d2.environment = 'PRODUCTION';

MERGE (d3:Database {id: 'DB-ORDERS'})
SET d3.name = 'Orders Database',
    d3.engine = 'POSTGRESQL',
    d3.environment = 'PRODUCTION';


// ==============================
// External APIs
// ==============================

MERGE (e1:ExternalAPI {id: 'API-STRIPE'})
SET e1.name = 'Stripe Payments API',
    e1.provider = 'Stripe';

MERGE (e2:ExternalAPI {id: 'API-SENDGRID'})
SET e2.name = 'SendGrid Email API',
    e2.provider = 'Twilio SendGrid';




// ==============================
// Team -> Application
// ==============================

MATCH (t:Team {id: 'TEAM-PAYMENTS'}),
      (a:Application {id: 'APP-PAYMENTS'})
MERGE (t)-[:OWNS]->(a);

MATCH (t:Team {id: 'TEAM-IDENTITY'}),
      (a:Application {id: 'APP-CUSTOMER'})
MERGE (t)-[:OWNS]->(a);

MATCH (t:Team {id: 'TEAM-COMMERCE'}),
      (a:Application {id: 'APP-ORDERS'})
MERGE (t)-[:OWNS]->(a);




// ==============================
// Application -> Service
// ==============================

MATCH (a:Application {id: 'APP-PAYMENTS'}),
      (s:Service {id: 'SVC-PAYMENT'})
MERGE (a)-[:USES]->(s);

MATCH (a:Application {id: 'APP-PAYMENTS'}),
      (s:Service {id: 'SVC-AUTH'})
MERGE (a)-[:USES]->(s);

MATCH (a:Application {id: 'APP-CUSTOMER'}),
      (s:Service {id: 'SVC-GATEWAY'})
MERGE (a)-[:USES]->(s);

MATCH (a:Application {id: 'APP-CUSTOMER'}),
      (s:Service {id: 'SVC-CUSTOMER'})
MERGE (a)-[:USES]->(s);

MATCH (a:Application {id: 'APP-ORDERS'}),
      (s:Service {id: 'SVC-GATEWAY'})
MERGE (a)-[:USES]->(s);

MATCH (a:Application {id: 'APP-ORDERS'}),
      (s:Service {id: 'SVC-ORDER'})
MERGE (a)-[:USES]->(s);



// ==============================
// Service -> Service dependencies
// ==============================

MATCH (s1:Service {id: 'SVC-PAYMENT'}),
      (s2:Service {id: 'SVC-AUTH'})
MERGE (s1)-[r:DEPENDS_ON]->(s2)
SET r.criticality = 'HIGH',
    r.dependencyType = 'SYNCHRONOUS';


MATCH (s1:Service {id: 'SVC-AUTH'}),
      (s2:Service {id: 'SVC-CUSTOMER'})
MERGE (s1)-[r:DEPENDS_ON]->(s2)
SET r.criticality = 'MEDIUM',
    r.dependencyType = 'SYNCHRONOUS';


MATCH (s1:Service {id: 'SVC-ORDER'}),
      (s2:Service {id: 'SVC-CUSTOMER'})
MERGE (s1)-[r:DEPENDS_ON]->(s2)
SET r.criticality = 'HIGH',
    r.dependencyType = 'SYNCHRONOUS';


MATCH (s1:Service {id: 'SVC-GATEWAY'}),
      (s2:Service {id: 'SVC-AUTH'})
MERGE (s1)-[r:DEPENDS_ON]->(s2)
SET r.criticality = 'HIGH',
    r.dependencyType = 'SYNCHRONOUS';







// ==============================
// Service -> Database
// ==============================

MATCH (s:Service {id: 'SVC-PAYMENT'}),
      (d:Database {id: 'DB-PAYMENTS'})
MERGE (s)-[:READS_FROM]->(d);

MATCH (s:Service {id: 'SVC-CUSTOMER'}),
      (d:Database {id: 'DB-CUSTOMER'})
MERGE (s)-[:READS_FROM]->(d);

MATCH (s:Service {id: 'SVC-ORDER'}),
      (d:Database {id: 'DB-ORDERS'})
MERGE (s)-[:READS_FROM]->(d);





// ==============================
// Service -> External API
// ==============================

MATCH (s:Service {id: 'SVC-PAYMENT'}),
      (e:ExternalAPI {id: 'API-STRIPE'})
MERGE (s)-[:CALLS]->(e);

MATCH (s:Service {id: 'SVC-NOTIFICATION'}),
      (e:ExternalAPI {id: 'API-SENDGRID'})
MERGE (s)-[:CALLS]->(e);



