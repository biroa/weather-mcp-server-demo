import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";

// Create an MCP server
const server = new McpServer({
    name: 'weather-mcp-server',
    version: '1.0.0'
});

server.tool(
    'getWeather', 
    'Tool to get weather information for a city',
    {
        city: z.string().describe('The name of the city to get weather information for')
    },
    async ({ city }) => {
        // get coordinates for the city (mocked for this example)
        const response = await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${city}&count=10&language=en&format=json`);
        const data = await response.json();
        
        // handle case where city is not found
        if (!data.results || data.results.length === 0) {
            return {
                content:[
                    {
                        type: 'text',
                        text: `City ${city} not found`
                    }
                ]
            }
        }

        // Get weather data based on the first result's latitude and longitude
        const {latitude, longitude} = data.results[0];
        const weatherResponse = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&hourly=temperature_2m,relative_humidity_2m,rain,showers,precipitation,precipitation_probability,snowfall,snow_depth,wind_speed_10m,wind_speed_120m,wind_speed_80m`);
        const weatherData = await weatherResponse.json();
        
        return {
            content:[
                {
                    type: 'text',
                    text: JSON.stringify(weatherData, null, 2)
                }
            ]
        }
    }
);

const transport = new StdioServerTransport();

// Start the server
server.connect(transport);