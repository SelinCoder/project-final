"""
Script to generate 5 cute cartoon baby images with diverse appearances
using OpenAI's GPT Image 1
"""
import asyncio
import os
import base64
from pathlib import Path
from dotenv import load_dotenv

# Load environment variables
load_dotenv(Path(__file__).parent / '.env')

from emergentintegrations.llm.openai.image_generation import OpenAIImageGeneration

# Define the 5 baby prompts with diverse appearances
BABY_PROMPTS = {
    "neh": {
        "filename": "baby_hungry.png",
        "prompt": """Cute kawaii cartoon baby illustration, simple and adorable style.
        Baby with light skin tone, blue eyes, and blonde wispy hair.
        The baby has a hungry expression, mouth open in an 'O' shape, reaching towards a baby bottle.
        Soft pastel pink background (#FFADAD). 
        Clean vector art style, round chubby cheeks, big expressive eyes.
        No text, centered composition, suitable for app icon."""
    },
    "owh": {
        "filename": "baby_sleepy.png",
        "prompt": """Cute kawaii cartoon baby illustration, simple and adorable style.
        Baby with medium brown skin tone, dark brown eyes, and black curly hair.
        The baby is yawning with closed eyes, looking very sleepy and peaceful.
        Soft pastel blue background (#A0C4FF).
        Clean vector art style, round chubby cheeks, wearing a small nightcap.
        No text, centered composition, suitable for app icon."""
    },
    "heh": {
        "filename": "baby_uncomfortable.png", 
        "prompt": """Cute kawaii cartoon baby illustration, simple and adorable style.
        Baby with olive/tan skin tone, green eyes, and light brown straight hair.
        The baby has a slightly uncomfortable expression, furrowed brows, pouting.
        Soft pastel green background (#CAFFBF).
        Clean vector art style, round chubby cheeks, big expressive eyes.
        No text, centered composition, suitable for app icon."""
    },
    "eairh": {
        "filename": "baby_gas.png",
        "prompt": """Cute kawaii cartoon baby illustration, simple and adorable style.
        Baby with dark brown skin tone, brown eyes, and black short hair.
        The baby is holding their tummy with a grimacing expression, showing mild discomfort.
        Soft pastel yellow background (#FDFFB6).
        Clean vector art style, round chubby cheeks, big expressive eyes.
        No text, centered composition, suitable for app icon."""
    },
    "eh": {
        "filename": "baby_burp.png",
        "prompt": """Cute kawaii cartoon baby illustration, simple and adorable style.
        Baby with East Asian features, light skin tone, dark almond-shaped eyes, and straight black hair.
        The baby is being held over a parent's shoulder in burping position, looking content.
        Soft pastel purple background (#BDB2FF).
        Clean vector art style, round chubby cheeks, peaceful expression.
        No text, centered composition, suitable for app icon."""
    }
}

async def generate_baby_images():
    """Generate all 5 baby images"""
    api_key = os.environ.get("EMERGENT_LLM_KEY")
    if not api_key:
        print("ERROR: EMERGENT_LLM_KEY not found in environment")
        return
    
    image_gen = OpenAIImageGeneration(api_key=api_key)
    
    # Create output directory
    output_dir = Path(__file__).parent / "static" / "images"
    output_dir.mkdir(parents=True, exist_ok=True)
    
    results = {}
    
    for sound_id, config in BABY_PROMPTS.items():
        print(f"\n🎨 Generating image for: {sound_id} ({config['filename']})")
        print(f"   Prompt: {config['prompt'][:100]}...")
        
        try:
            images = await image_gen.generate_images(
                prompt=config['prompt'],
                model="gpt-image-1",
                number_of_images=1
            )
            
            if images and len(images) > 0:
                # Save the image
                filepath = output_dir / config['filename']
                with open(filepath, "wb") as f:
                    f.write(images[0])
                
                print(f"   ✅ Saved to: {filepath}")
                results[sound_id] = str(filepath)
            else:
                print(f"   ❌ No image generated")
                results[sound_id] = None
                
        except Exception as e:
            print(f"   ❌ Error: {e}")
            results[sound_id] = None
    
    print("\n" + "="*50)
    print("GENERATION COMPLETE")
    print("="*50)
    
    for sound_id, filepath in results.items():
        status = "✅" if filepath else "❌"
        print(f"{status} {sound_id}: {filepath or 'FAILED'}")
    
    return results

if __name__ == "__main__":
    asyncio.run(generate_baby_images())
