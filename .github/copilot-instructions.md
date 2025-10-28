# Weather MCP Server - AI Coding Instructions

## Project Overview

This is a **Model Context Protocol (MCP) server** that provides weather data through a standardized tool interface. It runs as a stdio server that communicates via JSON-RPC, intended to be consumed by MCP clients like VS Code Copilot.

### Architecture
- **Single-file server**: `main.ts` contains the complete MCP server implementation
- **Transport**: Uses `StdioServerTransport` for JSON-RPC communication over stdin/stdout
- **Tool definition**: Exposes a single `getWeather` tool with Zod schema validation
- **Data flow**: City name → Geocoding API → Coordinates → Open-Meteo weather API → JSON response

## Key Technical Patterns

### MCP Server Structure
All tools follow this pattern (see `main.ts`):
```typescript
server.tool(
    'toolName',           // Tool identifier
    'Description',        // Human-readable description  
    { param: z.schema() }, // Zod schema for input validation
    async (params) => {    // Handler function
        return {
            content: [{ type: 'text', text: 'response' }]
        }
    }
);
```

### API Integration Pattern
The server chains two external APIs:
1. **Geocoding**: `geocoding-api.open-meteo.com` - converts city names to coordinates
2. **Weather**: `api.open-meteo.com` - fetches hourly forecast data (temperature, humidity, precipitation, wind)

Always handle the `!data.results` case for missing cities before proceeding to weather lookup.

## Development Workflow

### Running the Server
The server is executed via VS Code's MCP configuration (`.vscode/mcp.json`):
```bash
npx -y tsx main.ts
```

**Important**: This project uses CommonJS (`"type": "commonjs"` in `package.json`) but imports with `.js` extensions from `@modelcontextprotocol/sdk`. Do not change these import paths - they're required by the MCP SDK's module resolution.

### Testing
No automated tests exist yet. Test manually by:
1. Configuring `.vscode/mcp.json` to register the server
2. Using the MCP tool from VS Code Copilot Chat
3. Verifying responses for valid cities, invalid cities, and API failures

### Dependencies
- `@modelcontextprotocol/sdk`: Core MCP server framework (v1.20.2)
- `zod`: Runtime schema validation for tool parameters (v3.25.76)
- `tsx` (dev): TypeScript execution (installed via npx, not in package.json)

## Project Conventions

### Error Handling
Currently minimal - only handles missing city results. Consider enhancing:
- Network failures for API calls
- Malformed API responses
- Rate limiting

### Response Format
Always return MCP-compliant content structure:
```typescript
{
    content: [{ type: 'text', text: string }]
}
```

### Environment
- No environment variables or API keys required (using free Open-Meteo APIs)
- Server runs as a local process, not deployed anywhere

## Adding New Tools

To add a new weather-related tool:
1. Define it with `server.tool()` before `server.connect(transport)`
2. Use Zod schemas for parameter validation
3. Return responses in the `content` array format
4. Consider reusing the geocoding logic if location-based

## VS Code Integration

The `.vscode/mcp.json` configuration registers this as `my-local-weather-server`. The server name in code is `weather-mcp-server` - these can differ. The VS Code config determines how clients discover and invoke the server.
