import { Accordion } from '@/Components/ui/accordion';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { appName } from '@/lib/brand';
import { Head } from '@inertiajs/react';
import FAQ from '../Components/FAQs/FAQ';

export default function FAQSection() {
    return (
        <AuthenticatedLayout>
            <Head title="FAQs" />
            <section className="mt-1 w-full bg-white py-12">
                <div className="container mx-auto px-4 md:px-6">
                    <div className="mb-10 flex flex-col items-center text-center">
                        <h2 className="mb-2 text-3xl font-bold tracking-tight">
                            Frequently Asked Questions
                        </h2>
                        <p className="max-w-lg text-gray-500">
                            Find answers to common questions about {appName}.
                        </p>
                    </div>

                    <div className="mx-auto max-w-3xl">
                        <Accordion type="single" collapsible className="w-full">
                            <FAQ
                                value="faq-what"
                                question={`What is ${appName}?`}
                                answer={
                                    <div>
                                        <p>
                                            {appName} tracks the quality control
                                            of project work task by task. It
                                            helps a team to:
                                        </p>
                                        <ul className="my-6 ml-6 list-disc [&>li]:mt-2">
                                            <li>
                                                Plan how each task will be
                                                carried out before work starts.
                                            </li>
                                            <li>
                                                Make sure every task is reviewed
                                                by someone other than the person
                                                who did it.
                                            </li>
                                            <li>
                                                Record which specialists and
                                                peers were consulted along the
                                                way.
                                            </li>
                                            <li>
                                                Reuse the same task structure
                                                from one project to the next.
                                            </li>
                                        </ul>
                                    </div>
                                }
                            />
                            <FAQ
                                value="faq-structure"
                                question="How are tasks organised?"
                                answer="Each project has stages and a tree of task levels. A task belongs to one task level and one stage, and can be given a discipline, an assignee, a checker, a priority and a due date. Locking a stage makes its tasks read-only."
                            />
                            <FAQ
                                value="faq-status"
                                question="What do the statuses mean?"
                                answer="A task moves from Not started to In progress, then Ready for review once the assignee has finished, Reviewed once the checker is satisfied, and Completed when it is closed out."
                            />
                            <FAQ
                                value="faq-import"
                                question="Can I reuse the tasks from another project?"
                                answer="Yes. Open a project, choose Import, and pick a source project. Its stages, disciplines, task levels and tasks are copied across, with every task reset to Not started."
                            />
                            <FAQ
                                value="faq-find"
                                question="Why can't I see my project on the dashboard?"
                                answer="The dashboard lists the projects your group already tracks. Search for the project by name or number and use Load More to look it up in the project directory; it is added the first time you open it."
                            />
                            <FAQ
                                value="faq-demo"
                                question="Is this real data?"
                                answer="No. This is a demonstration: every project, person and task is fictional, and everyone who visits is signed in as the same demo user."
                            />
                        </Accordion>
                    </div>
                </div>
            </section>
        </AuthenticatedLayout>
    );
}
