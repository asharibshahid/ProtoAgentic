# My Project

This project is designed to implement a bot that interacts with users and utilizes the OpenAI API for generating responses. Below are the details regarding the setup and usage of the project.

## Project Structure

```
my-project
├── src
│   ├── app.ts
│   └── types
│       └── index.ts
├── package.json
├── tsconfig.json
└── README.md
```

## Setup Instructions

1. **Clone the repository:**
   ```
   git clone <repository-url>
   cd my-project
   ```

2. **Install dependencies:**
   ```
   npm install
   ```

3. **Create a `.env` file:**
   Copy the `.env.example` to `.env` and fill in the required environment variables.

4. **Run the application:**
   ```
   npm start
   ```

## Usage

- The bot can handle various commands and interactions. You can customize its behavior by modifying the `src/bot.js` file.
- The `OpenAIAgent` class in `src/openai-agent.js` is responsible for interfacing with the OpenAI API.
- Memory management for conversations is handled by the `MemoryManager` class in `src/memory-manager.js`.
- Incoming messages are processed by the `handleMessage` function in `src/message-handler.js`.

## Contributing

Contributions are welcome! Please open an issue or submit a pull request for any enhancements or bug fixes.

## License

This project is licensed under the MIT License. See the LICENSE file for more details.