import React, { useState, useEffect } from 'react'
import WebcamComponent from '../../barcode/capture-page'
import { decodeBarcode } from '../../api/barcode-decoder';


const BarcodeLookupPage = () => {
    const [imageBase64, setImageBase64] = useState('');
    const [image, setImage] = useState({});
    const [barcode, setBarcode] = useState('');

    const decode = () => {
        //useEffect(() => {
        decodeBarcode(imageBase64).then(response => setBarcode(response.barcode));
        //}, [imageBase64]);
    }
    //

    // reader.addEventListener("load", function () {
    //     // convert image file to base64 string
    //     const result = reader.result;
    //     if (result)
    //         setImage(result);
    // }, false);
    return (
        <div>
            {/* <WebcamComponent onCapture={setImageBase64} /> */}
            <div>
                {/* {image && <img src={image} />} */}
                {imageBase64}
                {imageBase64 && <img src={imageBase64} />}
            </div>
            <div>
                <button onClick={decode} >DECODE</button>
                <span>{barcode}</span>
            </div>
        </div>)
};


export default BarcodeLookupPage;