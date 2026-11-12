
/**
 * 
 * @param type string describing bundle type
 * @returns bundle id and type of bundle packaged as json
 */
export async function createBundle(type: string){
    const response = await fetch("http://localhost:8081/orders/bundles", {
        method: "POST",
        headers: {"Content-Type": "application/json"},
        body: JSON.stringify({type})
    });

    if(!response.ok){
        throw new Error("Failed to create bundle");
    }

    const text = await response.text();
    return text ? JSON.parse(text) : null;
}