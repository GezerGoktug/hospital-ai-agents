# **Hospital AI Multi-Agent System**

This project is a healthcare platform developed using React and Express. Users can interact with AI agents for hospital-related tasks. It includes a multi-agent system powered by Langchain and Langgraph to handle appointments, knowledge retrieval, and general support. Customers can ask the AI Chatbot for help with hospital general info, FAQs, or appointment scheduling. The chatbot routes the request to the appropriate specialized agent according to user intent and preferences.

### 🔑 **Features:**

- **Information & Guidance:**
  - Ask questions about hospital departments, general information, doctors, and FAQs.

- **Seamless Appointment Scheduling:**
  - Step-by-step conversational flow to book appointments.
  - Check doctor availability and schedule time slots dynamically.
  - Automatic Google Calendar integration to send event invites to both patient and doctor.

### 🔨 **Technologies Used:**

### 💻 **Frontend:**

- **React**: JavaScript library for building user interfaces.
- **Tailwind CSS**: Utility-first CSS framework for rapid UI development.
- **Shadcn UI**: Beautifully designed components built with Radix UI and Tailwind CSS.
- **Vite**: Next-generation frontend tooling for fast development.
- **Tanstack React Query**: Data-fetching library for managing server state and caching.
- **Axios**: Promise-based HTTP client for API requests.
- **Framer Motion**: Animation library for smooth transitions in React.
- **React Router Dom**: Routing library for navigation in SPAs.
- **Phosphor Icons**: For user interface icons.

### 🌐 **Backend:**
- **Express.js**: Web framework for building Rest APIs in Node.js.
- **Node.js**: JavaScript runtime environment.
- **MongoDB**: NoSQL Database system.
- **Mongoose**: ODM for MongoDB.
- **Langchain**: Framework for building LLM-powered applications.
- **Langgraph**: Orchestration tools for building controllable and cyclical multi-agent workflows.
- **Google GenAI**: LLM models used for reasoning and generation.
- **ChromaDB**: Local Vector Database Library for RAG.
- **Dotenv**: Loads environment variables for secure app configuration.
- **Cors**: To manage CORS policies.


### 🤖 **Agentic Workflow with Multi-Agent using Langchain and Langgraph**

An agentic workflow was created using Langchain and Langgraph to provide comprehensive hospital support. The system is designed with a router pattern where a main LLM agent acts as a classifier. 

When a user submits a query, the **Classifier Agent** analyzes the intent to determine which specialized tool or sub-agent should handle the request. For instance, if the user asks about visiting hours or specific doctors, the request is routed to the **Department Brief Lookup Agent**. If the user wants to book a check-up, it is routed to the **Appointment Agent**.

For hospital information, the **Department Brief Lookup Agent** utilizes a Retrieval-Augmented Generation (RAG) architecture. Text data is split into chunks, converted into vector embeddings, and stored in a local vector database. When a query is received, it performs a similarity search to retrieve the most relevant context, which is then provided to the LLM to generate an accurate, grounded response.

The **Appointment Agent** follows a dynamic, step-by-step conversational flow:
1. It requests necessary details from the user step-by-step (name, email, phone, doctor,  date).
2. It uses a tool to fetch available doctors for the chosen department.
3. Once the user selects a doctor and time, it uses another tool to check availability.
4. Upon user confirmation, the workflow routes to the **appointmentSaveDb** node to persist the appointment in the database.
5. If a validation error occurs or saving fails, the workflow loops back to the **Appointment Agent**, which explains the error to the user and asks for the missing or correct information again.
6. If the save is successful, the workflow proceeds to the **syncGoogleCalendar** node, integrating with Google Calendar to send an event invitation to both the doctor and the patient.

Langgraph orchestrates this entire process by managing the state of the conversation, routing between nodes (agents/tools), and allowing for complex, cyclical agentic workflows where agents can pause, validate, use tools, or wait for user input.

### Desktop View

<img width="500"  src="https://github.com/user-attachments/assets/f54d4bfb-8ed3-499b-a695-0bac8e910f45" />
<img width="500"  src="https://github.com/user-attachments/assets/f59ecad6-0bca-4e3f-aa38-d5e738ebd60e" />
<img width="500"  src="https://github.com/user-attachments/assets/ab6d586f-0353-42ae-b0fb-0e8017d93d92" />
<img width="500"  src="https://github.com/user-attachments/assets/f7d72492-2e36-4f0f-b2c4-d1f06753decd" />
<img width="500"  src="https://github.com/user-attachments/assets/e0fa0fe0-169e-40b3-a735-3ea808aebd9b" />
<img width="500"  src="https://github.com/user-attachments/assets/bff0eaa2-71be-486d-b1d7-e50b1c305a99" />
<img width="500"  src="https://github.com/user-attachments/assets/e014677b-f941-4b4b-9d1e-ff1c675da99b" />
<img width="500"  src="https://github.com/user-attachments/assets/e885fffc-165a-4e67-87e8-a6e7e1873f67" />
<img width="500"  src="https://github.com/user-attachments/assets/70d5f0d6-e560-46d0-8133-bb0b027237cc" />






### Mobile View

<img width=300  src="https://github.com/user-attachments/assets/718b885b-4b17-40dd-8529-9cc3ac7e9cb6" />
<img  width=300  src="https://github.com/user-attachments/assets/8b1b480e-bdca-4040-b820-f3c5463d09bb" />




## 🔧 **Setup**

1.**Download the repository**

```
git clone https://github.com/GezerGoktug/hospital-ai-agents.git
```

2.**Enter the project directory**

```
cd hospital-ai-agents
```

3.**Install Required Dependencies for Frontend**

```
cd frontend
pnpm install
```

4.**Create an .env file with the following content in the frontend directory**

```
VITE_REACT_API_URL = <YOUR_BACKEND_BASE_API_URL> 
```


5.**Go a up directory ,then enter backend directory**

```
cd ..
cd backend
```

6.**Install Required Dependencies for Backend**

```
pnpm install
```

7.**Create an .env file with the following content in the backend directory**

```
MONGO_URI = <YOUR_MONGO_URI>
PORT= <YOUR_BACKEND_RUNNING_PORT>
GOOGLE_API_KEY = <YOUR_GOOGLE_AI_STUDIO_API_KEY>
```

8.**Set up ChromaDB (Vector Database)**

You can run ChromaDB either locally via Docker or use their cloud service online.
**To run locally with Docker (Single Command):**
```
docker run -p 8000:8000 chromadb/chroma
```
*Note: Make sure Docker is installed and running.*
If you prefer, you can also use ChromaDB Cloud online and provide your connection details.

9.**Start the application backend directory**

```
pnpm run dev
```

10.**Then start the application frontend directory in a new terminal**

```
cd ../frontend
pnpm run dev
```

11.**Show in browser**

Go to `http://localhost:3000` in your browser for the frontend application.


## Contribute 🤝

- You can use the [Issues](https://github.com/GezerGoktug/hospital-ai-agents) tab for bug reports and suggestions.
- If you want to contribute to the project, create a fork and submit a pull request.
