import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StreamTransport } from '@modelcontextprotocol/sdk/server/stream.js';
import { CallToolRequestSchema, ListToolsRequestSchema } from '@modelcontextprotocol/sdk/types.js';
import express from 'express';
import dotenv from 'dotenv';

dotenv.config();

const KLAVIYO_API_KEY = process.env.KLAVIYO_API_KEY;
const KLAVIYO_API_REVISION = process.env.KLAVIYO_API_REVISION || '2025-01-15';
const PORT = process.env.PORT || 3000;

if (!KLAVIYO_API_KEY) {
  throw new Error('KLAVIYO_API_KEY environment variable is required');
}

// Klaviyo API helper
async function klaviyoRequest(endpoint, options = {}) {
  const url = `https://a.klaviyo.com/api${endpoint}`;
  const headers = {
    'Authorization': `Klaviyo-API-Key ${KLAVIYO_API_KEY}`,
    'revision': KLAVIYO_API_REVISION,
    'Accept': 'application/json',
    'Content-Type': 'application/json',
    ...options.headers
  };

  const response = await fetch(url, {
    ...options,
    headers
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Klaviyo API error: ${response.status} ${response.statusText} - ${errorText}`);
  }

  return response.json();
}

// Create MCP server
const server = new Server(
  {
    name: 'klaviyo-mcp-server',
    version: '1.0.0'
  },
  {
    capabilities: {
      tools: {}
    }
  }
);

// List available tools
server.setRequestHandler(ListToolsRequestSchema, async () => ({
  tools: [
    // Campaign Tools
    {
      name: 'get_campaigns',
      description: 'Get all campaigns with optional filtering',
      inputSchema: {
        type: 'object',
        properties: {
          filter: { type: 'string', description: 'Filter query (e.g., equals(status,"Sent"))' },
          page_size: { type: 'number', description: 'Results per page (default 20)' }
        }
      }
    },
    {
      name: 'get_campaign',
      description: 'Get a specific campaign by ID',
      inputSchema: {
        type: 'object',
        properties: {
          campaign_id: { type: 'string', description: 'Campaign ID', required: true }
        },
        required: ['campaign_id']
      }
    },
    {
      name: 'create_campaign',
      description: 'Create a new campaign',
      inputSchema: {
        type: 'object',
        properties: {
          name: { type: 'string', description: 'Campaign name', required: true },
          campaign_data: { type: 'object', description: 'Full campaign payload', required: true }
        },
        required: ['campaign_data']
      }
    },
    {
      name: 'get_campaign_tags',
      description: 'Get tags for a campaign',
      inputSchema: {
        type: 'object',
        properties: {
          campaign_id: { type: 'string', description: 'Campaign ID', required: true }
        },
        required: ['campaign_id']
      }
    },

    // Reporting Tools
    {
      name: 'get_campaign_performance',
      description: 'Get performance metrics for campaigns from Reporting API',
      inputSchema: {
        type: 'object',
        properties: {
          campaign_id: { type: 'string', description: 'Campaign ID (optional)' },
          start_date: { type: 'string', description: 'Start date (YYYY-MM-DD)' },
          end_date: { type: 'string', description: 'End date (YYYY-MM-DD)' }
        }
      }
    },
    {
      name: 'get_flow_performance',
      description: 'Get performance metrics for flows from Reporting API',
      inputSchema: {
        type: 'object',
        properties: {
          flow_id: { type: 'string', description: 'Flow ID (optional)' },
          start_date: { type: 'string', description: 'Start date (YYYY-MM-DD)' },
          end_date: { type: 'string', description: 'End date (YYYY-MM-DD)' }
        }
      }
    },

    // Events Tools
    {
      name: 'get_events',
      description: 'Get events with optional filtering',
      inputSchema: {
        type: 'object',
        properties: {
          metric_id: { type: 'string', description: 'Metric ID to filter by' },
          profile_id: { type: 'string', description: 'Profile ID to filter by' },
          start_date: { type: 'string', description: 'Start datetime (ISO format)' },
          end_date: { type: 'string', description: 'End datetime (ISO format)' },
          page_size: { type: 'number', description: 'Results per page (max 100, default 50)' }
        }
      }
    },
    {
      name: 'create_event',
      description: 'Create a single event',
      inputSchema: {
        type: 'object',
        properties: {
          metric_name: { type: 'string', description: 'Event metric name', required: true },
          profile_email: { type: 'string', description: 'Profile email', required: true },
          properties: { type: 'object', description: 'Event properties' },
          time: { type: 'string', description: 'Event timestamp (ISO format)' },
          value: { type: 'number', description: 'Event value' },
          unique_id: { type: 'string', description: 'Unique event ID (UUID recommended)' }
        },
        required: ['metric_name', 'profile_email']
      }
    },
    {
      name: 'bulk_create_events',
      description: 'Bulk create events (up to 1000 events)',
      inputSchema: {
        type: 'object',
        properties: {
          events_data: { type: 'object', description: 'Bulk events payload', required: true }
        },
        required: ['events_data']
      }
    },
    {
      name: 'list_metrics',
      description: 'List all available metrics (event types)',
      inputSchema: {
        type: 'object',
        properties: {}
      }
    },

    // Catalog Tools
    {
      name: 'get_catalog_items',
      description: 'Get catalog items with optional filtering',
      inputSchema: {
        type: 'object',
        properties: {
          filter: { type: 'string', description: 'Filter query' },
          page_size: { type: 'number', description: 'Results per page' }
        }
      }
    },
    {
      name: 'get_catalog_item',
      description: 'Get a specific catalog item',
      inputSchema: {
        type: 'object',
        properties: {
          item_id: { type: 'string', description: 'Catalog item ID', required: true }
        },
        required: ['item_id']
      }
    },
    {
      name: 'create_catalog_item',
      description: 'Create a catalog item',
      inputSchema: {
        type: 'object',
        properties: {
          external_id: { type: 'string', description: 'External ID', required: true },
          title: { type: 'string', description: 'Item title', required: true },
          description: { type: 'string', description: 'Item description', required: true },
          url: { type: 'string', description: 'Item URL', required: true },
          price: { type: 'number', description: 'Item price' },
          image_url: { type: 'string', description: 'Image URL' },
          category_ids: { type: 'array', description: 'Category IDs' }
        },
        required: ['external_id', 'title', 'description', 'url']
      }
    },
    {
      name: 'get_catalog_variants',
      description: 'Get catalog variants',
      inputSchema: {
        type: 'object',
        properties: {
          filter: { type: 'string', description: 'Filter query' },
          page_size: { type: 'number', description: 'Results per page' }
        }
      }
    },
    {
      name: 'create_catalog_variant',
      description: 'Create a catalog variant',
      inputSchema: {
        type: 'object',
        properties: {
          external_id: { type: 'string', description: 'External ID', required: true },
          title: { type: 'string', description: 'Variant title', required: true },
          description: { type: 'string', description: 'Variant description', required: true },
          sku: { type: 'string', description: 'SKU', required: true },
          inventory_quantity: { type: 'number', description: 'Inventory quantity', required: true },
          price: { type: 'number', description: 'Price' },
          url: { type: 'string', description: 'URL', required: true },
          item_id: { type: 'string', description: 'Parent item ID', required: true }
        },
        required: ['external_id', 'title', 'description', 'sku', 'inventory_quantity', 'url', 'item_id']
      }
    },
    {
      name: 'get_catalog_categories',
      description: 'Get catalog categories',
      inputSchema: {
        type: 'object',
        properties: {
          filter: { type: 'string', description: 'Filter query' },
          page_size: { type: 'number', description: 'Results per page' }
        }
      }
    },
    {
      name: 'create_catalog_category',
      description: 'Create a catalog category',
      inputSchema: {
        type: 'object',
        properties: {
          external_id: { type: 'string', description: 'External ID', required: true },
          name: { type: 'string', description: 'Category name', required: true },
          item_ids: { type: 'array', description: 'Item IDs in this category' }
        },
        required: ['external_id', 'name']
      }
    },

    // Custom Objects Tools
    {
      name: 'get_data_sources',
      description: 'Get all data sources',
      inputSchema: {
        type: 'object',
        properties: {}
      }
    },
    {
      name: 'create_data_source',
      description: 'Create a data source for custom objects',
      inputSchema: {
        type: 'object',
        properties: {
          title: { type: 'string', description: 'Data source title', required: true },
          description: { type: 'string', description: 'Description' },
          visibility: { type: 'string', description: 'Visibility (private/shared)', default: 'private' }
        },
        required: ['title']
      }
    },
    {
      name: 'bulk_create_data_source_records',
      description: 'Bulk create data source records (up to 500 records)',
      inputSchema: {
        type: 'object',
        properties: {
          data_source_id: { type: 'string', description: 'Data source ID', required: true },
          records: { type: 'array', description: 'Array of record objects', required: true }
        },
        required: ['data_source_id', 'records']
      }
    },

    // Lists Tools
    {
      name: 'get_lists',
      description: 'Get all lists',
      inputSchema: {
        type: 'object',
        properties: {
          filter: { type: 'string', description: 'Filter query' },
          page_size: { type: 'number', description: 'Results per page' }
        }
      }
    },
    {
      name: 'get_list',
      description: 'Get a specific list by ID',
      inputSchema: {
        type: 'object',
        properties: {
          list_id: { type: 'string', description: 'List ID', required: true }
        },
        required: ['list_id']
      }
    },
    {
      name: 'create_list',
      description: 'Create a new list',
      inputSchema: {
        type: 'object',
        properties: {
          name: { type: 'string', description: 'List name', required: true }
        },
        required: ['name']
      }
    },
    {
      name: 'update_list',
      description: 'Update a list name',
      inputSchema: {
        type: 'object',
        properties: {
          list_id: { type: 'string', description: 'List ID', required: true },
          name: { type: 'string', description: 'New list name', required: true }
        },
        required: ['list_id', 'name']
      }
    },
    {
      name: 'delete_list',
      description: 'Delete a list',
      inputSchema: {
        type: 'object',
        properties: {
          list_id: { type: 'string', description: 'List ID', required: true }
        },
        required: ['list_id']
      }
    },
    {
      name: 'get_list_profiles',
      description: 'Get profiles for a list',
      inputSchema: {
        type: 'object',
        properties: {
          list_id: { type: 'string', description: 'List ID', required: true },
          page_size: { type: 'number', description: 'Results per page (default 20)' }
        },
        required: ['list_id']
      }
    },
    {
      name: 'add_profiles_to_list',
      description: 'Add profiles to a list (up to 1000 profiles)',
      inputSchema: {
        type: 'object',
        properties: {
          list_id: { type: 'string', description: 'List ID', required: true },
          profile_ids: { type: 'array', description: 'Array of profile IDs', required: true }
        },
        required: ['list_id', 'profile_ids']
      }
    },
    {
      name: 'remove_profiles_from_list',
      description: 'Remove profiles from a list (up to 1000 profiles)',
      inputSchema: {
        type: 'object',
        properties: {
          list_id: { type: 'string', description: 'List ID', required: true },
          profile_ids: { type: 'array', description: 'Array of profile IDs', required: true }
        },
        required: ['list_id', 'profile_ids']
      }
    },
    {
      name: 'get_list_tags',
      description: 'Get tags for a list',
      inputSchema: {
        type: 'object',
        properties: {
          list_id: { type: 'string', description: 'List ID', required: true }
        },
        required: ['list_id']
      }
    },

    // Custom Metrics Tools
    {
      name: 'get_custom_metrics',
      description: 'Get all custom metrics',
      inputSchema: {
        type: 'object',
        properties: {
          fields: { type: 'string', description: 'Sparse fieldsets (e.g., "name,definition.aggregation_method")' }
        }
      }
    },
    {
      name: 'get_custom_metric',
      description: 'Get a specific custom metric',
      inputSchema: {
        type: 'object',
        properties: {
          metric_id: { type: 'string', description: 'Custom metric ID', required: true }
        },
        required: ['metric_id']
      }
    },
    {
      name: 'create_custom_metric',
      description: 'Create a custom metric',
      inputSchema: {
        type: 'object',
        properties: {
          name: { type: 'string', description: 'Metric name', required: true },
          definition: { type: 'object', description: 'Metric definition with aggregation_method and metric_groups', required: true }
        },
        required: ['name', 'definition']
      }
    },
    {
      name: 'update_custom_metric',
      description: 'Update a custom metric',
      inputSchema: {
        type: 'object',
        properties: {
          metric_id: { type: 'string', description: 'Custom metric ID', required: true },
          name: { type: 'string', description: 'New metric name' },
          definition: { type: 'object', description: 'New metric definition' }
        },
        required: ['metric_id']
      }
    },
    {
      name: 'delete_custom_metric',
      description: 'Delete a custom metric',
      inputSchema: {
        type: 'object',
        properties: {
          metric_id: { type: 'string', description: 'Custom metric ID', required: true }
        },
        required: ['metric_id']
      }
    },

    // Extended Reporting Tools
    {
      name: 'query_flow_series',
      description: 'Get flow performance broken down by time interval',
      inputSchema: {
        type: 'object',
        properties: {
          timeframe: { type: 'object', description: 'Timeframe with key or start/end', required: true },
          conversion_metric_id: { type: 'string', description: 'Conversion metric ID', required: true },
          statistics: { type: 'array', description: 'Array of statistics to retrieve', required: true },
          interval: { type: 'string', description: 'Time interval (daily, weekly, monthly, hourly)' },
          filter: { type: 'string', description: 'Filter query' }
        },
        required: ['timeframe', 'conversion_metric_id', 'statistics']
      }
    },
    {
      name: 'query_form_values',
      description: 'Get form performance values',
      inputSchema: {
        type: 'object',
        properties: {
          timeframe: { type: 'object', description: 'Timeframe with key or start/end', required: true },
          statistics: { type: 'array', description: 'Array of statistics to retrieve', required: true },
          filter: { type: 'string', description: 'Filter query' },
          group_by: { type: 'array', description: 'Group by fields (form_id, form_version_id)' }
        },
        required: ['timeframe', 'statistics']
      }
    },
    {
      name: 'query_form_series',
      description: 'Get form performance broken down by time interval',
      inputSchema: {
        type: 'object',
        properties: {
          timeframe: { type: 'object', description: 'Timeframe with key or start/end', required: true },
          statistics: { type: 'array', description: 'Array of statistics to retrieve', required: true },
          interval: { type: 'string', description: 'Time interval (daily, weekly, monthly, hourly)' },
          filter: { type: 'string', description: 'Filter query' }
        },
        required: ['timeframe', 'statistics']
      }
    },
    {
      name: 'query_segment_values',
      description: 'Get segment performance values',
      inputSchema: {
        type: 'object',
        properties: {
          timeframe: { type: 'object', description: 'Timeframe with key or start/end', required: true },
          statistics: { type: 'array', description: 'Array of statistics to retrieve', required: true },
          filter: { type: 'string', description: 'Filter query (segment_id)' }
        },
        required: ['timeframe', 'statistics']
      }
    },
    {
      name: 'query_segment_series',
      description: 'Get segment performance broken down by time interval',
      inputSchema: {
        type: 'object',
        properties: {
          timeframe: { type: 'object', description: 'Timeframe with key or start/end', required: true },
          statistics: { type: 'array', description: 'Array of statistics to retrieve', required: true },
          interval: { type: 'string', description: 'Time interval (daily, weekly, monthly, hourly)' },
          filter: { type: 'string', description: 'Filter query (segment_id)' }
        },
        required: ['timeframe', 'statistics']
      }
    }
  ]
}));

// Handle tool execution
server.setRequestHandler(CallToolRequestSchema, async (request) => {
  const { name, arguments: args } = request.params;

  try {
    switch (name) {
      // Campaign handlers
      case 'get_campaigns': {
        let endpoint = '/campaigns';
        const params = new URLSearchParams();
        if (args.filter) params.append('filter', args.filter);
        if (args.page_size) params.append('page[size]', args.page_size);
        if (params.toString()) endpoint += `?${params.toString()}`;

        const data = await klaviyoRequest(endpoint);
        return { content: [{ type: 'text', text: JSON.stringify(data, null, 2) }] };
      }

      case 'get_campaign': {
        const data = await klaviyoRequest(`/campaigns/${args.campaign_id}`);
        return { content: [{ type: 'text', text: JSON.stringify(data, null, 2) }] };
      }

      case 'create_campaign': {
        const data = await klaviyoRequest('/campaigns', {
          method: 'POST',
          body: JSON.stringify(args.campaign_data)
        });
        return { content: [{ type: 'text', text: JSON.stringify(data, null, 2) }] };
      }

      case 'get_campaign_tags': {
        const data = await klaviyoRequest(`/campaigns/${args.campaign_id}/tags`);
        return { content: [{ type: 'text', text: JSON.stringify(data, null, 2) }] };
      }

      // Reporting handlers
      case 'get_campaign_performance': {
        let endpoint = '/campaign-values-reports';
        const params = new URLSearchParams();

        const filters = [];
        if (args.campaign_id) filters.push(`equals(dimension.message_id,"${args.campaign_id}")`);
        if (args.start_date) filters.push(`greater-or-equal(dimension.send_time,"${args.start_date}")`);
        if (args.end_date) filters.push(`less-or-equal(dimension.send_time,"${args.end_date}")`);
        if (filters.length > 0) params.append('filter', filters.join(','));

        if (params.toString()) endpoint += `?${params.toString()}`;
        const data = await klaviyoRequest(endpoint);
        return { content: [{ type: 'text', text: JSON.stringify(data, null, 2) }] };
      }

      case 'get_flow_performance': {
        let endpoint = '/flow-values-reports';
        const params = new URLSearchParams();

        const filters = [];
        if (args.flow_id) filters.push(`equals(dimension.flow_id,"${args.flow_id}")`);
        if (args.start_date) filters.push(`greater-or-equal(dimension.send_time,"${args.start_date}")`);
        if (args.end_date) filters.push(`less-or-equal(dimension.send_time,"${args.end_date}")`);
        if (filters.length > 0) params.append('filter', filters.join(','));

        if (params.toString()) endpoint += `?${params.toString()}`;
        const data = await klaviyoRequest(endpoint);
        return { content: [{ type: 'text', text: JSON.stringify(data, null, 2) }] };
      }

      // Events handlers
      case 'get_events': {
        let endpoint = '/events';
        const params = new URLSearchParams();
        params.append('page[size]', args.page_size || 50);

        const filters = [];
        if (args.metric_id) filters.push(`equals(metric_id,"${args.metric_id}")`);
        if (args.profile_id) filters.push(`equals(profile_id,"${args.profile_id}")`);
        if (args.start_date) filters.push(`greater-or-equal(datetime,"${args.start_date}")`);
        if (args.end_date) filters.push(`less-or-equal(datetime,"${args.end_date}")`);
        if (filters.length > 0) params.append('filter', filters.join(','));

        endpoint += `?${params.toString()}`;
        const data = await klaviyoRequest(endpoint);
        return { content: [{ type: 'text', text: JSON.stringify(data, null, 2) }] };
      }

      case 'create_event': {
        const payload = {
          data: {
            type: 'event',
            attributes: {
              properties: args.properties || {},
              metric: {
                data: {
                  type: 'metric',
                  attributes: { name: args.metric_name }
                }
              },
              profile: {
                data: {
                  type: 'profile',
                  attributes: { email: args.profile_email }
                }
              }
            }
          }
        };

        if (args.time) payload.data.attributes.time = args.time;
        if (args.value !== undefined) payload.data.attributes.value = args.value;
        if (args.unique_id) payload.data.attributes.unique_id = args.unique_id;

        const data = await klaviyoRequest('/events', {
          method: 'POST',
          body: JSON.stringify(payload)
        });
        return { content: [{ type: 'text', text: JSON.stringify(data, null, 2) }] };
      }

      case 'bulk_create_events': {
        const data = await klaviyoRequest('/event-bulk-create-jobs', {
          method: 'POST',
          body: JSON.stringify(args.events_data)
        });
        return { content: [{ type: 'text', text: JSON.stringify(data, null, 2) }] };
      }

      case 'list_metrics': {
        const data = await klaviyoRequest('/metrics');
        return { content: [{ type: 'text', text: JSON.stringify(data, null, 2) }] };
      }

      // Catalog handlers
      case 'get_catalog_items': {
        let endpoint = '/catalog-items';
        const params = new URLSearchParams();
        if (args.filter) params.append('filter', args.filter);
        if (args.page_size) params.append('page[size]', args.page_size);
        if (params.toString()) endpoint += `?${params.toString()}`;

        const data = await klaviyoRequest(endpoint);
        return { content: [{ type: 'text', text: JSON.stringify(data, null, 2) }] };
      }

      case 'get_catalog_item': {
        const data = await klaviyoRequest(`/catalog-items/${args.item_id}`);
        return { content: [{ type: 'text', text: JSON.stringify(data, null, 2) }] };
      }

      case 'create_catalog_item': {
        const payload = {
          data: {
            type: 'catalog-item',
            attributes: {
              external_id: args.external_id,
              title: args.title,
              description: args.description,
              url: args.url,
              integration_type: '$custom',
              catalog_type: '$default'
            }
          }
        };

        if (args.price !== undefined) payload.data.attributes.price = args.price;
        if (args.image_url) payload.data.attributes.image_full_url = args.image_url;
        if (args.category_ids && args.category_ids.length > 0) {
          payload.data.relationships = {
            categories: {
              data: args.category_ids.map(id => ({ type: 'catalog-category', id }))
            }
          };
        }

        const data = await klaviyoRequest('/catalog-items', {
          method: 'POST',
          body: JSON.stringify(payload)
        });
        return { content: [{ type: 'text', text: JSON.stringify(data, null, 2) }] };
      }

      case 'get_catalog_variants': {
        let endpoint = '/catalog-variants';
        const params = new URLSearchParams();
        if (args.filter) params.append('filter', args.filter);
        if (args.page_size) params.append('page[size]', args.page_size);
        if (params.toString()) endpoint += `?${params.toString()}`;

        const data = await klaviyoRequest(endpoint);
        return { content: [{ type: 'text', text: JSON.stringify(data, null, 2) }] };
      }

      case 'create_catalog_variant': {
        const payload = {
          data: {
            type: 'catalog-variant',
            attributes: {
              external_id: args.external_id,
              title: args.title,
              description: args.description,
              sku: args.sku,
              inventory_quantity: args.inventory_quantity,
              url: args.url,
              published: true
            },
            relationships: {
              item: {
                data: {
                  type: 'catalog-item',
                  id: args.item_id
                }
              }
            }
          }
        };

        if (args.price !== undefined) payload.data.attributes.price = args.price;

        const data = await klaviyoRequest('/catalog-variants', {
          method: 'POST',
          body: JSON.stringify(payload)
        });
        return { content: [{ type: 'text', text: JSON.stringify(data, null, 2) }] };
      }

      case 'get_catalog_categories': {
        let endpoint = '/catalog-categories';
        const params = new URLSearchParams();
        if (args.filter) params.append('filter', args.filter);
        if (args.page_size) params.append('page[size]', args.page_size);
        if (params.toString()) endpoint += `?${params.toString()}`;

        const data = await klaviyoRequest(endpoint);
        return { content: [{ type: 'text', text: JSON.stringify(data, null, 2) }] };
      }

      case 'create_catalog_category': {
        const payload = {
          data: {
            type: 'catalog-category',
            attributes: {
              external_id: args.external_id,
              name: args.name,
              integration_type: '$custom',
              catalog_type: '$default'
            }
          }
        };

        if (args.item_ids && args.item_ids.length > 0) {
          payload.data.relationships = {
            items: {
              data: args.item_ids.map(id => ({ type: 'catalog-item', id }))
            }
          };
        }

        const data = await klaviyoRequest('/catalog-categories', {
          method: 'POST',
          body: JSON.stringify(payload)
        });
        return { content: [{ type: 'text', text: JSON.stringify(data, null, 2) }] };
      }

      // Custom Objects handlers
      case 'get_data_sources': {
        const data = await klaviyoRequest('/data-sources');
        return { content: [{ type: 'text', text: JSON.stringify(data, null, 2) }] };
      }

      case 'create_data_source': {
        const payload = {
          data: {
            type: 'data-source',
            attributes: {
              title: args.title,
              visibility: args.visibility || 'private'
            }
          }
        };

        if (args.description) payload.data.attributes.description = args.description;

        const data = await klaviyoRequest('/data-sources', {
          method: 'POST',
          body: JSON.stringify(payload)
        });
        return { content: [{ type: 'text', text: JSON.stringify(data, null, 2) }] };
      }

      case 'bulk_create_data_source_records': {
        const payload = {
          data: {
            type: 'data-source-record-bulk-create-job',
            attributes: {
              'data-source-records': {
                data: args.records.map(record => ({
                  type: 'data-source-record',
                  attributes: { record }
                }))
              }
            },
            relationships: {
              'data-source': {
                data: {
                  type: 'data-source',
                  id: args.data_source_id
                }
              }
            }
          }
        };

        const data = await klaviyoRequest('/data-source-record-bulk-create-jobs', {
          method: 'POST',
          body: JSON.stringify(payload)
        });
        return { content: [{ type: 'text', text: JSON.stringify(data, null, 2) }] };
      }

      // Lists handlers
      case 'get_lists': {
        let endpoint = '/lists';
        const params = new URLSearchParams();
        if (args.filter) params.append('filter', args.filter);
        if (args.page_size) params.append('page[size]', args.page_size);
        if (params.toString()) endpoint += `?${params.toString()}`;

        const data = await klaviyoRequest(endpoint);
        return { content: [{ type: 'text', text: JSON.stringify(data, null, 2) }] };
      }

      case 'get_list': {
        const data = await klaviyoRequest(`/lists/${args.list_id}`);
        return { content: [{ type: 'text', text: JSON.stringify(data, null, 2) }] };
      }

      case 'create_list': {
        const payload = {
          data: {
            type: 'list',
            attributes: { name: args.name }
          }
        };

        const data = await klaviyoRequest('/lists', {
          method: 'POST',
          body: JSON.stringify(payload)
        });
        return { content: [{ type: 'text', text: JSON.stringify(data, null, 2) }] };
      }

      case 'update_list': {
        const payload = {
          data: {
            type: 'list',
            id: args.list_id,
            attributes: { name: args.name }
          }
        };

        const data = await klaviyoRequest(`/lists/${args.list_id}`, {
          method: 'PATCH',
          body: JSON.stringify(payload)
        });
        return { content: [{ type: 'text', text: JSON.stringify(data, null, 2) }] };
      }

      case 'delete_list': {
        await klaviyoRequest(`/lists/${args.list_id}`, { method: 'DELETE' });
        return { content: [{ type: 'text', text: 'List deleted successfully' }] };
      }

      case 'get_list_profiles': {
        let endpoint = `/lists/${args.list_id}/profiles`;
        const params = new URLSearchParams();
        if (args.page_size) params.append('page[size]', args.page_size);
        if (params.toString()) endpoint += `?${params.toString()}`;

        const data = await klaviyoRequest(endpoint);
        return { content: [{ type: 'text', text: JSON.stringify(data, null, 2) }] };
      }

      case 'add_profiles_to_list': {
        const payload = {
          data: args.profile_ids.map(id => ({ type: 'profile', id }))
        };

        const data = await klaviyoRequest(`/lists/${args.list_id}/relationships/profiles`, {
          method: 'POST',
          body: JSON.stringify(payload)
        });
        return { content: [{ type: 'text', text: JSON.stringify(data, null, 2) }] };
      }

      case 'remove_profiles_from_list': {
        const payload = {
          data: args.profile_ids.map(id => ({ type: 'profile', id }))
        };

        await klaviyoRequest(`/lists/${args.list_id}/relationships/profiles`, {
          method: 'DELETE',
          body: JSON.stringify(payload)
        });
        return { content: [{ type: 'text', text: 'Profiles removed successfully' }] };
      }

      case 'get_list_tags': {
        const data = await klaviyoRequest(`/lists/${args.list_id}/tags`);
        return { content: [{ type: 'text', text: JSON.stringify(data, null, 2) }] };
      }

      // Custom Metrics handlers
      case 'get_custom_metrics': {
        let endpoint = '/custom-metrics';
        if (args.fields) {
          const params = new URLSearchParams();
          params.append('fields[custom-metric]', args.fields);
          endpoint += `?${params.toString()}`;
        }

        const data = await klaviyoRequest(endpoint);
        return { content: [{ type: 'text', text: JSON.stringify(data, null, 2) }] };
      }

      case 'get_custom_metric': {
        const data = await klaviyoRequest(`/custom-metrics/${args.metric_id}`);
        return { content: [{ type: 'text', text: JSON.stringify(data, null, 2) }] };
      }

      case 'create_custom_metric': {
        const payload = {
          data: {
            type: 'custom-metric',
            attributes: {
              name: args.name,
              definition: args.definition
            }
          }
        };

        const data = await klaviyoRequest('/custom-metrics', {
          method: 'POST',
          body: JSON.stringify(payload)
        });
        return { content: [{ type: 'text', text: JSON.stringify(data, null, 2) }] };
      }

      case 'update_custom_metric': {
        const payload = {
          data: {
            type: 'custom-metric',
            id: args.metric_id,
            attributes: {}
          }
        };

        if (args.name) payload.data.attributes.name = args.name;
        if (args.definition) payload.data.attributes.definition = args.definition;

        const data = await klaviyoRequest(`/custom-metrics/${args.metric_id}`, {
          method: 'PATCH',
          body: JSON.stringify(payload)
        });
        return { content: [{ type: 'text', text: JSON.stringify(data, null, 2) }] };
      }

      case 'delete_custom_metric': {
        await klaviyoRequest(`/custom-metrics/${args.metric_id}`, { method: 'DELETE' });
        return { content: [{ type: 'text', text: 'Custom metric deleted successfully' }] };
      }

      // Extended Reporting handlers
      case 'query_flow_series': {
        const payload = {
          data: {
            type: 'flow-series-report',
            attributes: {
              timeframe: args.timeframe,
              conversion_metric_id: args.conversion_metric_id,
              statistics: args.statistics
            }
          }
        };

        if (args.interval) payload.data.attributes.interval = args.interval;
        if (args.filter) payload.data.attributes.filter = args.filter;

        const data = await klaviyoRequest('/flow-series-reports', {
          method: 'POST',
          body: JSON.stringify(payload)
        });
        return { content: [{ type: 'text', text: JSON.stringify(data, null, 2) }] };
      }

      case 'query_form_values': {
        const payload = {
          data: {
            type: 'form-values-report',
            attributes: {
              timeframe: args.timeframe,
              statistics: args.statistics
            }
          }
        };

        if (args.filter) payload.data.attributes.filter = args.filter;
        if (args.group_by) payload.data.attributes.group_by = args.group_by;

        const data = await klaviyoRequest('/form-values-reports', {
          method: 'POST',
          body: JSON.stringify(payload)
        });
        return { content: [{ type: 'text', text: JSON.stringify(data, null, 2) }] };
      }

      case 'query_form_series': {
        const payload = {
          data: {
            type: 'form-series-report',
            attributes: {
              timeframe: args.timeframe,
              statistics: args.statistics
            }
          }
        };

        if (args.interval) payload.data.attributes.interval = args.interval;
        if (args.filter) payload.data.attributes.filter = args.filter;

        const data = await klaviyoRequest('/form-series-reports', {
          method: 'POST',
          body: JSON.stringify(payload)
        });
        return { content: [{ type: 'text', text: JSON.stringify(data, null, 2) }] };
      }

      case 'query_segment_values': {
        const payload = {
          data: {
            type: 'segment-values-report',
            attributes: {
              timeframe: args.timeframe,
              statistics: args.statistics
            }
          }
        };

        if (args.filter) payload.data.attributes.filter = args.filter;

        const data = await klaviyoRequest('/segment-values-reports', {
          method: 'POST',
          body: JSON.stringify(payload)
        });
        return { content: [{ type: 'text', text: JSON.stringify(data, null, 2) }] };
      }

      case 'query_segment_series': {
        const payload = {
          data: {
            type: 'segment-series-report',
            attributes: {
              timeframe: args.timeframe,
              statistics: args.statistics
            }
          }
        };

        if (args.interval) payload.data.attributes.interval = args.interval;
        if (args.filter) payload.data.attributes.filter = args.filter;

        const data = await klaviyoRequest('/segment-series-reports', {
          method: 'POST',
          body: JSON.stringify(payload)
        });
        return { content: [{ type: 'text', text: JSON.stringify(data, null, 2) }] };
      }

      default:
        throw new Error(`Unknown tool: ${name}`);
    }
  } catch (error) {
    return {
      content: [{ type: 'text', text: `Error: ${error.message}` }],
      isError: true
    };
  }
});

// Express app for HTTP streaming transport
const app = express();
app.use(express.json());

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ status: 'ok', service: 'klaviyo-mcp-server' });
});

// HTTP Streamable endpoint for MCP (n8n compatible)
app.post('/mcp', async (req, res) => {
  console.log('New MCP connection established');

  try {
    // Set streaming headers
    res.setHeader('Content-Type', 'application/json');
    res.setHeader('Transfer-Encoding', 'chunked');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');

    // Create stream transport using request/response streams
    const transport = new StreamTransport(req, res);

    // Connect server to transport
    await server.connect(transport);

    console.log('MCP server connected via HTTP Streamable transport');

    // Handle client disconnect
    req.on('close', () => {
      console.log('MCP connection closed');
      transport.close();
    });

  } catch (error) {
    console.error('MCP connection error:', error);
    if (!res.headersSent) {
      res.status(500).json({ error: error.message });
    }
  }
});

// Root endpoint info
app.get('/', (req, res) => {
  res.json({
    name: 'Klaviyo MCP Server',
    version: '1.0.0',
    transport: 'HTTP Streamable',
    endpoints: {
      mcp: '/mcp (POST)',
      health: '/health (GET)'
    },
    tools: 43,
    apis: [
      'Campaigns',
      'Reporting',
      'Events',
      'Catalogs',
      'Lists',
      'Custom Metrics',
      'Custom Objects'
    ]
  });
});

// Start server
app.listen(PORT, () => {
  console.log(`\n${'='.repeat(60)}`);
  console.log(`🚀 Klaviyo MCP Server running`);
  console.log(`${'='.repeat(60)}`);
  console.log(`📡 MCP Endpoint:    http://localhost:${PORT}/mcp`);
  console.log(`💚 Health check:    http://localhost:${PORT}/health`);
  console.log(`🔗 Server info:     http://localhost:${PORT}/`);
  console.log(`${'='.repeat(60)}`);
  console.log(`\nFor n8n configuration:`);
  console.log(`  Endpoint: localhost:${PORT}/mcp`);
  console.log(`  Transport: HTTP Streamable`);
  console.log(`${'='.repeat(60)}\n`);
});