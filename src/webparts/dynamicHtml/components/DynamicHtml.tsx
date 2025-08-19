import * as React from 'react';
import { IDynamicHtmlProps } from './IDynamicHtmlProps';
import { getSP } from './Config/pnpjs-config';

interface IListItem {
	Title: string;
	Content: string;
	Section: string;
}

const DynamicHtml: React.FC<IDynamicHtmlProps> = ({ listName, pageName, section, cssLink, jsLink }) => {
	const [items, setItems] = React.useState<IListItem[]>([]);
	const [loading, setLoading] = React.useState(true);
	const contentRef = React.useRef<HTMLDivElement>(null);

	const spContext = getSP();

	React.useEffect(() => {
		if (!listName || !pageName || !section) {
			setItems([]);
			setLoading(false);
			return;
		}

		const fetchItems = async (): Promise<void> => {
			try {
				const listItems = await spContext.web.lists
					.getByTitle(listName)
					.items.filter(`Title eq '${pageName}' and Section eq '${section}'`)
					.select('Content')();
				setItems(listItems);
			} catch (err) {
				console.log(err.message);
				setItems([]);
			} finally {
				setLoading(false);
			}
		};

		setLoading(true);
		// eslint-disable-next-line no-void
		void fetchItems();
	}, [listName, pageName, section]);

	// Dynamically inject JS after content is rendered
	React.useEffect(() => {
		if (!loading && jsLink && contentRef.current) {
			const jsLinks = jsLink.split('|').map((link) => link.trim());
			jsLinks.forEach((src) => {
				const script = document.createElement('script');
				script.src = src;
				script.async = true;
				contentRef.current?.appendChild(script);
			});
		}
	}, [loading, jsLink]);

	if (!listName || !pageName || !section) {
		return <div>Please configure the HTML web part first.</div>;
	}

	if (loading) {
		return <div>Loading...</div>;
	}

	if (items.length === 0) {
		return <div>No content found for the specified configuration.</div>;
	}

	const cssLinks = cssLink ? cssLink.split('|').map((link) => link.trim()) : [];

	return (
		<>
			{/* Inject CSS links */}
			{cssLinks.map((link, idx) => (
				<link key={`css-${idx}`} rel='stylesheet' href={link} />
			))}

			{/* Render HTML content */}
			<div ref={contentRef}>
				{items.map((item, idx) => (
					<div key={idx} dangerouslySetInnerHTML={{ __html: item.Content }} />
				))}
			</div>
		</>
	);
};

export default DynamicHtml;
