import * as React from 'react';
import * as ReactDom from 'react-dom';
import { Version } from '@microsoft/sp-core-library';
import { IPropertyPaneConfiguration, PropertyPaneTextField } from '@microsoft/sp-property-pane';
import { BaseClientSideWebPart } from '@microsoft/sp-webpart-base';

// import * as strings from 'DynamicHtmlWebPartStrings';
import DynamicHtml from './components/DynamicHtml';
import { IDynamicHtmlProps } from './components/IDynamicHtmlProps';

// pnp imports
import { getSP } from './components/Config/pnpjs-config';
import { SPFx, spfi } from '@pnp/sp';
import '@pnp/sp/webs';
///

export interface IDynamicHtmlWebPartProps {
	listName: string;
	pageName: string;
	section: string;
	cssLink: string;
	jsLink: string;
}

export default class DynamicHtmlWebPart extends BaseClientSideWebPart<IDynamicHtmlWebPartProps> {
	public render(): void {
		const element: React.ReactElement<IDynamicHtmlProps> = React.createElement(DynamicHtml, {
			listName: this.properties.listName,
			pageName: this.properties.pageName,
			section: this.properties.section,
			cssLink: this.properties.cssLink,
			jsLink: this.properties.jsLink,
			sp: spfi().using(SPFx(this.context)),
		});

		ReactDom.render(element, this.domElement);
	}
	protected async onInit(): Promise<void> {
		getSP(this.context);
	}

	protected onDispose(): void {
		ReactDom.unmountComponentAtNode(this.domElement);
	}

	protected get dataVersion(): Version {
		return Version.parse('1.0');
	}

	protected getPropertyPaneConfiguration(): IPropertyPaneConfiguration {
		return {
			pages: [
				{
					// header: {
					// 	description: strings.PropertyPaneDescription,
					// },
					groups: [
						{
							groupName: 'Configure Dynamic HTML',
							groupFields: [
								PropertyPaneTextField('listName', {
									label: 'List Name',
								}),
								PropertyPaneTextField('pageName', {
									label: 'Page Name',
								}),
								PropertyPaneTextField('section', {
									label: 'Section',
								}),
								PropertyPaneTextField('cssLink', {
									label: 'CSS Link',
								}),
								PropertyPaneTextField('jsLink', {
									label: 'JS Link',
								}),
							],
						},
					],
				},
			],
		};
	}
}
