import { useState, useRef, useEffect } from 'react';
import axios from 'axios';

// --- Nuevo componente para mostrar la imagen con cuadros de OCR ---
const OCRResultView = ({ imageUrl, ocrData, onConfirm, onRetake }) => {
    const imgRef = useRef(null);
    const canvasRef = useRef(null);
    const [imgLoaded, setImgLoaded] = useState(false);

    useEffect(() => {
        if (imgLoaded && ocrData && canvasRef.current) {
            const canvas = canvasRef.current;
            const ctx = canvas.getContext('2d');
            const img = imgRef.current;

            // Ajustar tamaño del canvas al tamaño de la imagen
            canvas.width = img.naturalWidth;
            canvas.height = img.naturalHeight;

            ctx.clearRect(0, 0, canvas.width, canvas.height); // Limpiar cualquier dibujo anterior
            ctx.drawImage(img, 0, 0, canvas.width, canvas.height); // Dibujar la imagen

            // Estilos para los cuadros de detección
            ctx.strokeStyle = 'rgba(255, 0, 0, 0.8)'; // Rojo semitransparente
            ctx.lineWidth = 2;
            ctx.fillStyle = 'rgba(255, 255, 0, 0.2)'; // Relleno amarillo claro
            ctx.font = 'bold 24px Arial';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';

            // --- SIMULACIÓN DE CUADROS DE TEXTO ---
            // Esto es un ejemplo. En una implementación real, estas coordenadas vendrían del backend.
            const boxes = [
                { text: ocrData.dni || 'DNI', x: 0.1, y: 0.3, width: 0.8, height: 0.1 }, // DNI
                { text: ocrData.nombres || 'NOMBRES', x: 0.1, y: 0.45, width: 0.8, height: 0.1 }, // Nombres
                { text: ocrData.apellidos || 'APELLIDOS', x: 0.1, y: 0.6, width: 0.8, height: 0.1 }, // Apellidos
            ];

            boxes.forEach(box => {
                const drawX = canvas.width * box.x;
                const drawY = canvas.height * box.y;
                const drawWidth = canvas.width * box.width;
                const drawHeight = canvas.height * box.height;

                ctx.strokeRect(drawX, drawY, drawWidth, drawHeight);
                ctx.fillRect(drawX, drawY, drawWidth, drawHeight);
                
                // Opcional: mostrar el texto detectado dentro del cuadro
                ctx.fillStyle = 'black';
                ctx.fillText(box.text, drawX + drawWidth / 2, drawY + drawHeight / 2);
            });
        }
    }, [imgLoaded, ocrData]);

    return (
        <div className="fixed inset-0 bg-black bg-opacity-75 z-50 flex flex-col justify-center items-center p-4">
            <div className="relative w-full max-w-lg h-[400px] flex justify-center items-center bg-gray-900 rounded-md">
                <img
                    ref={imgRef}
                    src={imageUrl}
                    alt="Cédula capturada para OCR"
                    className="max-h-full max-w-full object-contain"
                    onLoad={() => setImgLoaded(true)}
                    style={{ display: imgLoaded ? 'block' : 'none' }} // Esconder img hasta que cargue para evitar parpadeo
                />
                <canvas 
                    ref={canvasRef} 
                    className="absolute top-0 left-0 w-full h-full object-contain"
                    style={{ display: imgLoaded ? 'block' : 'none' }} // Mostrar canvas solo cuando img cargó
                ></canvas>
                {!imgLoaded && <p className="text-white">Cargando imagen...</p>}
            </div>
            
            <div className="flex gap-4 mt-4">
                <button onClick={onConfirm} className="px-6 py-2 rounded-md text-white bg-green-600 hover:bg-green-700">Confirmar Datos</button>
                <button onClick={onRetake} className="px-6 py-2 rounded-md text-gray-700 bg-gray-200 hover:bg-gray-300">Tomar Otra Foto</button>
            </div>
        </div>
    );
};

// Componente para la vista de la cámara
const CameraView = ({ onCapture, onClose }) => {
    const videoRef = useRef(null);

    useEffect(() => {
        const startCamera = async () => {
            try {
                const stream = await navigator.mediaDevices.getUserMedia({ video: true });
                if (videoRef.current) {
                    videoRef.current.srcObject = stream;
                }
            } catch (err) {
                console.error("Error al acceder a la cámara: ", err);
                alert("No se pudo acceder a la cámara. Asegúrate de haber dado los permisos necesarios.");
                onClose();
            }
        };
        startCamera();

        return () => {
            if (videoRef.current && videoRef.current.srcObject) {
                videoRef.current.srcObject.getTracks().forEach(track => track.stop());
            }
        };
    }, [onClose]);

    const handleCaptureClick = () => {
        const canvas = document.createElement('canvas');
        const video = videoRef.current;
        if (video) {
            canvas.width = video.videoWidth;
            canvas.height = video.videoHeight;
            canvas.getContext('2d').drawImage(video, 0, 0);
            const imageUrl = canvas.toDataURL('image/jpeg');
            onCapture(imageUrl);
        }
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-75 z-50 flex flex-col justify-center items-center p-4">
            <video ref={videoRef} autoPlay playsInline className="w-full max-w-lg rounded-md"></video>
            <div className="flex gap-4 mt-4">
                <button onClick={handleCaptureClick} className="px-6 py-2 rounded-md text-white bg-blue-600 hover:bg-blue-700">Capturar</button>
                <button onClick={onClose} className="px-6 py-2 rounded-md text-gray-700 bg-gray-200 hover:bg-gray-300">Cancelar</button>
            </div>
        </div>
    );
};

// Componente principal del formulario de visitante
export default function VisitorForm({ onAddVisitor, onClose }) {
    const [formData, setFormData] = useState({
        dni: '', name: '', birthDate: '', age: '', phone: '', mobile: '', email: '',
        observations: '', siteType: 'CATTLEYA', site: '',
        vehicleOption: 'none', vehicleType: '', vehiclePlate: '',
        petOption: 'none', petType: '', petName: '',
        dniPhoto: null,
    });
    
    const [properties, setProperties] = useState([]);
    const [isCameraOpen, setIsCameraOpen] = useState(false);
    const [isOcrProcessing, setIsOcrProcessing] = useState(false);
    const [ocrResult, setOcrResult] = useState(null); // Almacena el resultado del OCR
    const [capturedImageUrl, setCapturedImageUrl] = useState(null); // Almacena la URL de la imagen capturada

    useEffect(() => {
        const fetchProperties = async () => {
            try {
                const response = await axios.get('http://127.0.0.1:5000/api/properties');
                setProperties(response.data);
            } catch (error) {
                console.error("Error al obtener propiedades:", error);
            }
        };
        fetchProperties();
    }, []);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
        if (name === 'birthDate') {
            setFormData(prev => ({ ...prev, age: calculateAge(value) }));
        }
    };

    const calculateAge = (birthDate) => {
        if (!birthDate) return '';
        const age = new Date().getFullYear() - new Date(birthDate).getFullYear();
        return age > 0 ? age.toString() : '';
    };
    
    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            await onAddVisitor({
                dni: formData.dni,
                name: formData.name,
                site: formData.site,
                birthDate: formData.birthDate,
                phone: formData.phone,
                mobile: formData.mobile,
                email: formData.email,
                observations: formData.observations,
                siteType: formData.siteType,
                vehicleOption: formData.vehicleOption,
                vehicleType: formData.vehicleType,
                vehiclePlate: formData.vehiclePlate,
                petOption: formData.petOption,
                petType: formData.petType,
                petName: formData.petName,
                dniPhoto: formData.dniPhoto,
            });
            onClose();
        } catch (error) {
            console.error('Error al registrar visitante:', error);
            alert('Error al registrar visitante. Por favor, intente de nuevo.');
        }
    };

    const handlePhotoCapture = async (imageUrl) => {
        setCapturedImageUrl(imageUrl); // Guarda la imagen capturada
        setIsOcrProcessing(true); // Inicia la carga del OCR
        setIsCameraOpen(false); // Cierra la vista de la cámara
        
        try {
            const response = await axios.post('http://127.0.0.1:5000/api/ocr', { image: imageUrl });
            const { nombres, apellidos, dni } = response.data;
            
            // Almacena el resultado del OCR para mostrarlo en OCRResultView
            setOcrResult({ nombres, apellidos, dni });

        } catch (error) {
            console.error("Error en el OCR:", error);
            alert("No se pudo procesar la imagen con el OCR.");
            setOcrResult(null); // Limpiar resultado en caso de error
        } finally {
            setIsOcrProcessing(false); // Detiene la carga del OCR
        }
    };

    const handleConfirmOcr = () => {
        // Aplica los datos del OCR al formulario
        setFormData(prev => ({
            ...prev,
            name: `${ocrResult.nombres} ${ocrResult.apellidos}`.trim(),
            dni: ocrResult.dni,
            dniPhoto: capturedImageUrl,
        }));
        setOcrResult(null); // Cierra la vista de resultados del OCR
        setCapturedImageUrl(null); // Limpia la imagen capturada
    };

    const handleRetakePhoto = () => {
        setOcrResult(null); // Limpia el resultado del OCR
        setCapturedImageUrl(null); // Limpia la imagen
        setIsCameraOpen(true); // Abre la cámara de nuevo
    };

    // Agrupa las propiedades por torre para el Select
    const groupedProperties = properties.reduce((acc, prop) => {
        if (!acc[prop.tower]) {
            acc[prop.tower] = [];
        }
        acc[prop.tower].push(prop);
        return acc;
    }, {});

    return (
        <>
            {isCameraOpen && (
                <CameraView
                    onCapture={handlePhotoCapture}
                    onClose={() => setIsCameraOpen(false)}
                />
            )}
            
            {/* Muestra el resultado del OCR si está disponible */}
            {ocrResult && capturedImageUrl && !isCameraOpen && (
                <OCRResultView
                    imageUrl={capturedImageUrl}
                    ocrData={ocrResult}
                    onConfirm={handleConfirmOcr}
                    onRetake={handleRetakePhoto}
                />
            )}

            <form onSubmit={handleSubmit} className="space-y-4 text-sm w-full max-w-2xl mx-auto">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    <div className="md:col-span-2 space-y-4">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <InputField label="Documento Identidad" name="dni" value={formData.dni} onChange={handleChange} required />
                            <InputField label="Nombre" name="name" value={formData.name} onChange={handleChange} required />
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <InputField label="Fecha Nacimiento" name="birthDate" type="date" value={formData.birthDate} onChange={handleChange} />
                            <InputField label="Edad" name="age" value={formData.age} readOnly />
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <InputField label="Teléfono" name="phone" value={formData.phone} onChange={handleChange} />
                            <InputField label="Celular" name="mobile" value={formData.mobile} onChange={handleChange} />
                        </div>
                        <InputField label="Correo" name="email" type="email" value={formData.email} onChange={handleChange} />
                    </div>
                    
                    <div className="flex flex-col justify-start items-center space-y-2">
                        <div className="flex justify-center items-center bg-gray-200 dark:bg-gray-700 rounded-md h-48 w-full">
                            {isOcrProcessing ? (
                                <p className="text-gray-500">Procesando OCR...</p>
                            ) : formData.dniPhoto ? (
                                <img src={formData.dniPhoto} alt="Cédula capturada" className="object-contain h-full w-full rounded-md" />
                            ) : (
                                <span className="text-gray-500">Foto Cédula</span>
                            )}
                        </div>
                        <button
                            type="button"
                            onClick={() => setIsCameraOpen(true)}
                            className="w-full px-4 py-2 rounded-md text-white bg-gray-600 hover:bg-gray-700"
                            disabled={isOcrProcessing}
                        >
                            Tomar Foto de Cédula
                        </button>
                    </div>
                </div>
                
                <TextAreaField label="Observaciones" name="observations" value={formData.observations} onChange={handleChange} />
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <SelectField
                        label="Tipo de Sitio"
                        name="siteType"
                        value={formData.siteType}
                        onChange={handleChange}
                        options={[
                            { value: 'CATTLEYA', label: 'CATTLEYA' },
                            { value: 'TORRE ANEXA', label: 'TORRE ANEXA' },
                            { value: 'ZONAS COMUNES', label: 'ZONAS COMUNES' },
                        ]}
                    />
                    {formData.siteType !== 'ZONAS COMUNES' && (
                        <select
                            id="site"
                            name="site"
                            value={formData.site}
                            onChange={handleChange}
                            required
                            className="block w-full p-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 sm:text-sm dark:bg-gray-700 dark:border-gray-600"
                        >
                            <option value="">Selecciona un apartamento</option>
                            {Object.keys(groupedProperties).map(tower => (
                                <optgroup label={`Torre ${tower}`} key={tower}>
                                    {groupedProperties[tower].map(prop => (
                                        <option key={prop.id} value={prop.apartment}>{prop.apartment}</option>
                                    ))}
                                </optgroup>
                            ))}
                        </select>
                    )}
                </div>

                <div className="border-t pt-4">
                    <h3 className="font-semibold mb-2">Vehículo</h3>
                    <div className="flex items-center space-x-4 mb-2">
                        <RadioOption id="v-none" name="vehicleOption" value="none" checked={formData.vehicleOption === 'none'} onChange={handleChange}>No tiene</RadioOption>
                        <RadioOption id="v-car" name="vehicleOption" value="car" checked={formData.vehicleOption === 'car'} onChange={handleChange}>Carro</RadioOption>
                        <RadioOption id="v-moto" name="vehicleOption" value="moto" checked={formData.vehicleOption === 'moto'} onChange={handleChange}>Moto</RadioOption>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <InputField label="Tipo" name="vehicleType" value={formData.vehicleType} onChange={handleChange} disabled={formData.vehicleOption === 'none'} />
                        <InputField label="Placa" name="vehiclePlate" value={formData.vehiclePlate} onChange={handleChange} disabled={formData.vehicleOption === 'none'} />
                    </div>
                </div>

                <div className="flex justify-end pt-4 gap-3">
                    <button type="button" onClick={onClose} className="px-4 py-2 rounded-md text-gray-700 bg-gray-100 hover:bg-gray-200 dark:bg-gray-600 dark:text-gray-200 dark:hover:bg-gray-500">Cancelar</button>
                    <button type="submit" className="px-4 py-2 rounded-md text-white bg-blue-600 hover:bg-blue-700">Registrar Visita</button>
                </div>
            </form>
        </>
    );
}

// Componentes auxiliares (sin cambios)
const InputField = ({ label, name, ...props }) => (
    <div>
      <label htmlFor={name} className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">{label}</label>
      <input id={name} name={name} {...props} className="block w-full p-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 sm:text-sm dark:bg-gray-700 dark:border-gray-600 disabled:bg-gray-200 dark:disabled:bg-gray-800" />
    </div>
  );
  const TextAreaField = ({ label, name, ...props }) => (
    <div>
      <label htmlFor={name} className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">{label}</label>
      <textarea id={name} name={name} rows={3} {...props} className="block w-full p-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 sm:text-sm dark:bg-gray-700 dark:border-gray-600" />
    </div>
  );
  const RadioOption = ({ id, name, children, ...props }) => (
    <div className="flex items-center">
      <input id={id} name={name} type="radio" {...props} className="h-4 w-4 text-blue-600 border-gray-300 focus:ring-blue-500" />
      <label htmlFor={id} className="ml-2 block text-sm text-gray-900 dark:text-gray-300">{children}</label>
    </div>
  );
  const SelectField = ({ label, name, options, ...props }) => (
    <div>
      <label htmlFor={name} className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">{label}</label>
      <select id={name} name={name} {...props} className="block w-full p-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 sm:text-sm dark:bg-gray-700 dark:border-gray-600">
        {options.map(option => (
          <option key={option.value} value={option.value}>{option.label}</option>
        ))}
      </select>
    </div>
);