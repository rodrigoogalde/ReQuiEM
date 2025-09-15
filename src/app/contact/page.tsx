import { Head } from "@/src/components/head/Head";
import { ContactForm } from "./contactForm";

export default async function Contact() {
    return (
        <div>
            <Head title="Contacto" description="Tienes alguna pregunta? Contáctanos"  components={[]}/>
            <ContactForm />
        </div>
    )
}
