import type {
	IAuthenticateGeneric,
	Icon,
	ICredentialTestRequest,
	ICredentialType,
	INodeProperties,
} from 'n8n-workflow';

export class LocalAiScoreApi implements ICredentialType {
	name = 'localAiScoreApi';

	displayName = 'Local AI Score API';

	icon: Icon = {
		light: 'file:../icons/localaiscore.svg',
		dark: 'file:../icons/localaiscore.dark.svg',
	};

	documentationUrl = 'https://github.com/localaiscore/n8n-nodes-localaiscore#credentials';

	properties: INodeProperties[] = [
		{
			displayName: 'API Key',
			name: 'apiKey',
			type: 'string',
			typeOptions: { password: true },
			default: '',
			required: true,
			description:
				'Create a key under Connect AI in your Local AI Score account. It starts with las_.',
		},
	];

	authenticate: IAuthenticateGeneric = {
		type: 'generic',
		properties: { headers: { 'x-api-key': '={{$credentials.apiKey}}' } },
	};

	test: ICredentialTestRequest = {
		request: { baseURL: 'https://localaiscore.com/api/v1', url: '/companies', method: 'GET' },
	};
}
