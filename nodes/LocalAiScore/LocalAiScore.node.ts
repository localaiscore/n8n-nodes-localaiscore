import type {
	IDataObject,
	IExecuteFunctions,
	IHttpRequestOptions,
	INodeExecutionData,
	INodeType,
	INodeTypeDescription,
	JsonObject,
} from 'n8n-workflow';
import { NodeApiError, NodeConnectionTypes, NodeOperationError } from 'n8n-workflow';

const BASE_URL = 'https://localaiscore.com/api/v1';

/** The list in the answer that becomes one item per entry. Without it, the whole answer is one item. */
const LISTS: Record<string, string> = {
	companies: 'companies',
	ranking: 'ranking',
	questions: 'questions',
	sources: 'sites',
};

export class LocalAiScore implements INodeType {
	description: INodeTypeDescription = {
		displayName: 'Local AI Score',
		name: 'localAiScore',
		icon: {
			light: 'file:../../icons/localaiscore.svg',
			dark: 'file:../../icons/localaiscore.dark.svg',
		},
		group: ['input'],
		version: [1],
		subtitle: '={{$parameter["operation"] + ": " + $parameter["resource"]}}',
		description: 'Read how often ChatGPT, Claude and Perplexity name a local business',
		defaults: { name: 'Local AI Score' },
		inputs: [NodeConnectionTypes.Main],
		outputs: [NodeConnectionTypes.Main],
		usableAsTool: true,
		credentials: [{ name: 'localAiScoreApi', required: true }],
		properties: [
			{
				displayName: 'Resource',
				name: 'resource',
				type: 'options',
				noDataExpression: true,
				default: 'company',
				options: [
					{ name: 'Company', value: 'company' },
					{ name: 'Report', value: 'report' },
				],
			},
			{
				displayName: 'Operation',
				name: 'operation',
				type: 'options',
				noDataExpression: true,
				default: 'getAll',
				displayOptions: { show: { resource: ['company'] } },
				options: [
					{
						name: 'Get Many',
						value: 'getAll',
						action: 'Get many companies',
						description: 'Companies and markets in your account, with their IDs',
					},
				],
			},
			{
				displayName: 'Operation',
				name: 'operation',
				type: 'options',
				noDataExpression: true,
				default: 'score',
				displayOptions: { show: { resource: ['report'] } },
				options: [
					{
						name: 'Get Cited Sites',
						value: 'sources',
						action: 'Get cited sites',
						description: 'Sites that OpenAI and Claude cite for your questions',
					},
					{
						name: 'Get Questions',
						value: 'questions',
						action: 'Get questions',
						description: 'How often each question led to your company',
					},
					{
						name: 'Get Ranking',
						value: 'ranking',
						action: 'Get ranking',
						description: 'All companies the AIs named, most named first',
					},
					{
						name: 'Get Score',
						value: 'score',
						action: 'Get score',
						description: 'Share of AI answers that name the company, per AI and over time',
					},
					{
						name: 'Get Tasks',
						value: 'tasks',
						action: 'Get tasks',
						description: 'Open tasks, and what changed after finished ones',
					},
				],
			},
			{
				displayName: 'Company ID',
				name: 'companyId',
				type: 'number',
				required: true,
				default: 1,
				typeOptions: { minValue: 1 },
				description: 'ID from the operation Get Many of the resource Company',
				displayOptions: { show: { resource: ['report'] } },
			},
			{
				displayName: 'Limit',
				name: 'limit',
				type: 'number',
				default: 50,
				typeOptions: { minValue: 1, maxValue: 100 },
				description: 'Max number of results to return',
				displayOptions: { show: { resource: ['report'], operation: ['ranking', 'sources'] } },
			},
		],
	};

	async execute(this: IExecuteFunctions): Promise<INodeExecutionData[][]> {
		const out: INodeExecutionData[] = [];
		for (let i = 0; i < this.getInputData().length; i++) {
			try {
				let part = 'companies';
				const request: IHttpRequestOptions = {
					method: 'GET',
					url: `${BASE_URL}/companies`,
					json: true,
				};
				if (this.getNodeParameter('resource', i) === 'report') {
					part = this.getNodeParameter('operation', i) as string;
					const id = Number(this.getNodeParameter('companyId', i));
					if (!Number.isInteger(id) || id < 1) {
						throw new NodeOperationError(this.getNode(), 'Company ID must be a whole number', {
							itemIndex: i,
						});
					}
					request.url += `/${id}/${part}`;
					if (['ranking', 'sources'].includes(part)) {
						request.qs = { limit: this.getNodeParameter('limit', i) as number };
					}
				}
				const data = (await this.helpers.httpRequestWithAuthentication.call(
					this,
					'localAiScoreApi',
					request,
				)) as IDataObject;
				const rows = LISTS[part] ? (data[LISTS[part]] as IDataObject[]) : [data];
				out.push(...rows.map((json) => ({ json, pairedItem: { item: i } })));
			} catch (error) {
				if (this.continueOnFail()) {
					out.push({ json: { error: (error as Error).message }, pairedItem: { item: i } });
					continue;
				}
				if (error instanceof NodeOperationError) {
					throw new NodeOperationError(this.getNode(), error, { itemIndex: i });
				}
				throw new NodeApiError(this.getNode(), error as JsonObject, { itemIndex: i });
			}
		}
		return [out];
	}
}
