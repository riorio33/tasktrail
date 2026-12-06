import {
    AccordionContent,
    AccordionItem,
    AccordionTrigger,
} from '@/Components/ui/accordion';

export type FAQProps = {
    value: string;
    question: string;
    answer: React.ReactNode;
};

const FAQ = ({ value, question, answer }: FAQProps) => (
    <AccordionItem value={value}>
        <AccordionTrigger className="text-left font-medium">
            {question}
        </AccordionTrigger>
        <AccordionContent>
            <div className="pt-2 text-gray-600">{answer}</div>
        </AccordionContent>
    </AccordionItem>
);

export default FAQ;
