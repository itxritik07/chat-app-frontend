import { WebContainer } from "@webcontainer/api";

let activeSession = null;

// Each Run starts with a clean filesystem and only one container can boot at once.
export const createWebContainerSession = () => {
    const previous = activeSession?.stop() || Promise.resolve();
    let stopping;

    const ready = previous.then(() => {
        if (stopping) {
            throw new Error("Run cancelled");
        }

        return WebContainer.boot({ coep: "require-corp" });
    });

    const session = {
        ready,
        stop() {
            if (!stopping) {
                stopping = ready
                    .then(container => container.teardown(), () => {})
                    .finally(() => {
                        if (activeSession === session) {
                            activeSession = null;
                        }
                    });
            }

            return stopping;
        }
    };

    activeSession = session;
    return session;
};
