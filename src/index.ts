import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import {
  CallToolRequestSchema,
  ErrorCode,
  ListToolsRequestSchema,
  McpError,
} from '@modelcontextprotocol/sdk/types.js';
import { z } from 'zod';

class CaloryCounterServer {
  private server: Server;

  constructor() {
    this.server = new Server(
      {
        name: 'calory-counter-mcp',
        version: '0.1.0',
      },
      {
        capabilities: {
          tools: {},
        },
      }
    );

    this.setupToolHandlers();
    
    // Error handling
    this.server.onerror = (error) => console.error('[MCP Error]', error);
    process.on('SIGINT', async () => {
      await this.server.close();
      process.exit(0);
    });
  }

  private setupToolHandlers() {
    this.server.setRequestHandler(ListToolsRequestSchema, async () => ({
      tools: [
        {
          name: 'calculate_calories',
          description: 'Calculate calories for a given food item (mock)',
          inputSchema: {
            type: 'object',
            properties: {
              food: { type: 'string', description: 'Name of the food item' },
              amount_grams: { type: 'number', description: 'Amount in grams' },
            },
            required: ['food', 'amount_grams'],
          },
        },
      ],
    }));

    this.server.setRequestHandler(CallToolRequestSchema, async (request) => {
      if (request.params.name === 'calculate_calories') {
        // Validate input using Zod (optional but good practice)
        const schema = z.object({
          food: z.string(),
          amount_grams: z.number(),
        });
        
        const { food, amount_grams } = schema.parse(request.params.arguments);

        return {
          content: [
            {
              type: 'text',
              text: `Calculated calories for ${amount_grams}g of ${food}: 0 (Mock)`,
            },
          ],
        };
      }
      throw new McpError(ErrorCode.MethodNotFound, 'Unknown tool');
    });
  }

  async run() {
    const transport = new StdioServerTransport();
    await this.server.connect(transport);
    console.error('Calory Counter MCP server running on stdio');
  }
}

const server = new CaloryCounterServer();
server.run().catch(console.error);
