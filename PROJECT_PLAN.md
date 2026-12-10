Problem Statement:

The Custom Guitar Builder program will enable users to build and customize their own electric guitars through the selection of various guitar parts, body styles, pickups, necks, hardware, and finishes. The program will show the custom configuration of the user's guitar, provide an estimate of the cost, and enable users to check the available guitar parts.

Primary Target Users:

The primary target users are guitar lovers, musicians, and people interested in building their own personalized electric guitars without having knowledge of building guitars.

Minimum Viable Product (MVP)
The following are five features that must be included in the initial working model:
1. User Registration and Login: Ability to register and login for users.
2. Guitar Customization: Ability to choose various guitar bodies, pickups, necks, hardware, and finishes.
3. Build Preview: Ability to preview the chosen guitar build along with the description of the build.
4. Price Calculation: Automatic calculation of the price of the built guitar using selected components.
5. Catalog of Guitar Parts: Possibility for users to look through catalog of guitar parts and details of each part.
Stretch Goals
The following features may be added once the MVP is completed:
- Save multiple builds of custom guitars into a user's profile.
- Option for uploading the custom build and/or image of the guitar.
- Additional guitar bodies and colors.
- 3D visualization of the guitar.
- Ability to share custom builds with other users.
- Shopping cart and checkout.

User Story 1: Account Creation and Login

As a user, I want to create an account and login, so that I can utilize the features of the application and ultimately save my guitar design.

User Story 2: Guitar Parts and Finishes Selection

As a fan of guitars, I want to choose the parts and finishes of the guitar, so that I can design my guitar according to my tastes.

User Story 3: Guitar Preview and Cost Estimate

As a user, I want to preview my designed guitar and the cost of the guitar, so that I get an idea of the appearance and cost of my guitar.

User Story 4: Browsing Guitar Parts

As a user, I want to be able to browse through the guitar parts and get information about the parts, so that I can select the desired parts for my guitar.

User Story 1: Account Management
- Users can create accounts using username, email, and password.
- The application verifies the validity of the required information.
- The application rejects incorrect email addresses and passwords.
- Passwords are stored as securely hashed.
- Users can log in using their credentials.
- An error message is shown for invalid login attempts.
- Certain actions require authentication.
User Story 2: Guitar Building
- Users can choose the guitar body type.
- Users can choose the pickup type.
- Users can choose the neck type.
- Users can choose the guitar hardware.
- Users can choose the guitar finish.
- The application shows currently chosen parts.
- Changes in selection are reflected immediately.
- Required fields have to be filled in before submission.
User Story 3: Guitar Preview and Estimation
- The application shows the chosen build configuration.
- Description of the guitar is updated accordingly.
- Estimated price is calculated based on selected parts.
- The application provides a default name if the user left it blank.
- Confirmation message is displayed after finishing the build.
- Calculated price reflects the total value of selected components.

- Message indicating the non-existence of requested component is displayed.
- - Users are allowed access to a catalog of guitar parts.
- All parts display their names, descriptions, and prices.
- Users may choose one of the parts to get more information on it.
- Every part is identified uniquely.
- In case the requested part is not found, an appropriate message is displayed.

The application will make use of a database for storing user accounts, guitar parts, and custom guitars.
Main Data Entities
Entity	Important Attributes
User	id, username, email, passwordHash
GuitarBuild	id, userId, guitarName, totalPrice, createdAt
GuitarPart	id, name, category, description, price, image
BuildComponent	id, buildId, partId

Entity Relationships
- A single user may create several guitar builds.
- Every guitar build has exactly one owner.
- A single guitar build may consist of many components.
- Every component refers to a guitar part.
- A guitar part may be included in several guitar builds.
Relationship Diagram
USER
  |
  | One-to-Many
  |
GUITAR BUILD
  |
  | One-to-Many
  |
BUILD COMPONENT
  |
  | Many-to-One
  |
GUITAR PART

Primary Application Views
View	Route	Description
Home	/	Shows an introduction of the application
Login	/login	Allows existing users to login
Register	/register	Allows new users to register
Guitar Builder	/builder	Allows users to customize the guitars
Guitar Parts	/items	Shows all guitar parts that can be used
Part Details	/items/:id	Shows details of the particular part
My Builds	/my-builds	Shows user's guitar builds

Primary User Journey
1. The user opens the homepage of the application
2. The user either registers or logs in using their account
3. The user goes to the Guitar Builder view
4. The user chooses a body, pickups, neck, hardware, and finish
5. The application shows updated guitar preview and cost estimate
6. The user checks their configured guitar
7. The user saves the build to their account (stretch goal)

REST API endpoints will be available at the backend for handling authentication, guitar parts, and guitar builds.
HTTP Method	Endpoint	Purpose	Authorization
POST	/api/auth/register	Register a new user	Public
POST	/api/auth/login	Login as an existing user	Public
GET	/api/auth/me	Get user details of logged-in user	Protected
GET	/api/items	Get all guitar parts	Public
GET	/api/items/:id	Get a single guitar part	Public
POST	/api/builds	Create and store guitar build	Protected
GET	/api/builds	Get stored builds by user	Protected
GET	/api/builds/:id	Get a particular build	Protected

API Requirements:
- All API endpoints will provide a response in JSON format.
- User registration will ensure validity of user details.
- Passwords will be hashed before storing in the database.
- Authentication will be required for protected API endpoints.
- Users will be able to view/edit their guitar builds.
- Requests that fail will receive corresponding HTTP error codes such as 400, 401, 403, and 404.

Development Roadmap
Roadmap item	Task	Goal
1. Project Setup	Set up React, Vite, back end, and database	Lay the groundwork for the project
2. Authentication	Finish sign-up and login process	Give users access to their accounts
3. Guitar Parts	Catalog guitar parts and individual pages	Showcase parts available
4. Guitar Builder	Offer customization options and calculate costs	Create the builder itself
5. Testing	Test all endpoints, validations, and front end	Remove errors from the application
6. Final Touches	Enhance responsiveness and finish stretch goals if possible	Prepare application for completion

Risk 1: Backend API Authentication Issues
- Problem: The login and registration procedures can be compromised by erroneous API requests, wrong password handling, or bad database settings.
- Solution: Conduct separate testing of authentication endpoints and employ password encryption and session/token-based authentication.
Risk 2: Frontend/Backend Integration
- Problem: Components of the frontend application might not properly connect to the backend API.
- Solution: Before integrating frontend components to API endpoints, test them separately and employ consistent JSON responses format.
Risk 3: Expansion of Project Scope
- Problem: Additional project scope (3D rendering and online purchase) might consume excessive time needed to implement the basic functionality of the application.
- Solution: Focus on implementing the five MVP features, then move onto additional scope.
Risk 4: Improper Calculation of the Guitar Cost
- Problem: The displayed cost of the guitar does not properly correlate with chosen components.
- Solution: Save component costs to the database and sum up their costs based on the selected ones.

The aim of the Custom Guitar Builder project is to develop a working, interactive web application that allows users to register, choose the parts of the guitar, customize an electric guitar, and see the design and cost of the customized guitar.

In the MVP, we would first develop the basic functionalities, which include customizing the guitar, user authentication, the parts catalog, and the backend of the app.
