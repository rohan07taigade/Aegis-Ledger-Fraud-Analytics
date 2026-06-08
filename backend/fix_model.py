import zipfile
import json
import os

model_path = os.path.join("data", "autoencoder_model.keras")
temp_path = os.path.join("data", "temp_model.keras")

with zipfile.ZipFile(model_path, 'r') as z_in:
    with zipfile.ZipFile(temp_path, 'w') as z_out:
        for item in z_in.infolist():
            content = z_in.read(item.filename)
            if item.filename == "config.json":
                config = json.loads(content.decode('utf-8'))
                
                # Traverse and remove quantization_config
                def remove_quant(d):
                    if isinstance(d, dict):
                        if 'quantization_config' in d:
                            del d['quantization_config']
                        for k, v in d.items():
                            remove_quant(v)
                    elif isinstance(d, list):
                        for v in d:
                            remove_quant(v)
                
                remove_quant(config)
                content = json.dumps(config).encode('utf-8')
            z_out.writestr(item, content)

os.replace(temp_path, model_path)
print("Fixed model successfully!")
