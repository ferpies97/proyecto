
"use client";

import { useState, useRef } from "react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { PlaceHolderImages } from "@/lib/placeholder-images";
import { BookOpen, Clock, Briefcase, GraduationCap, Edit, Save, Camera, ShieldCheck } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";


export default function ProfilePage() {
  const initialProfileImage = PlaceHolderImages.find(p => p.id === 'profile-avatar');
  const [isEditing, setIsEditing] = useState(false);
  const [profile, setProfile] = useState({
    name: "Nombre de Usuario",
    age: "25",
    education: "Licenciatura en Ciencias de la Computación",
  });
  const [profileImage, setProfileImage] = useState(initialProfileImage?.imageUrl);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [password, setPassword] = useState("");
  const [showPasswordDialog, setShowPasswordDialog] = useState(false);
  const { toast } = useToast();

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setProfile((prev) => ({ ...prev, [name]: value }));
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 2 * 1024 * 1024) { // 2MB limit
          toast({
              variant: "destructive",
              title: "Archivo muy grande",
              description: "Por favor, seleccione una imagen de menos de 2MB.",
          });
          return;
      }
      if (!file.type.startsWith('image/')) {
          toast({
              variant: "destructive",
              title: "Tipo de archivo no válido",
              description: "Por favor, seleccione un archivo de imagen.",
          });
          return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        setProfileImage(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleAvatarClick = () => {
    if (isEditing) {
      fileInputRef.current?.click();
    }
  };
  
  const handleEditClick = () => {
    if (isEditing) {
        setIsEditing(false);
    } else {
        setShowPasswordDialog(true);
    }
  };

  const handlePasswordCheck = () => {
    if (password === 'ferpies97') {
      setIsEditing(true);
      setShowPasswordDialog(false);
      setPassword("");
      toast({
        title: "Acceso concedido",
        description: "Ahora puedes editar tu perfil.",
      });
    } else {
      toast({
        variant: "destructive",
        title: "Contraseña incorrecta",
        description: "No tienes permiso para editar el perfil.",
      });
      setPassword("");
    }
  };

  return (
    <div className="max-w-4xl mx-auto">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="md:col-span-1">
          <Card className="shadow-lg">
            <CardHeader className="items-center text-center">
              <div className="relative">
                <Avatar 
                  className={`w-32 h-32 mb-4 border-4 border-primary shadow-md ${isEditing ? 'cursor-pointer hover:opacity-80 transition-opacity' : ''}`}
                  onClick={handleAvatarClick}
                >
                  <AvatarImage src={profileImage} alt="User avatar" />
                  <AvatarFallback>U</AvatarFallback>
                </Avatar>
                {isEditing && (
                  <div className="absolute bottom-4 right-0 bg-primary p-2 rounded-full text-primary-foreground pointer-events-none">
                    <Camera className="w-4 h-4" />
                  </div>
                )}
                 <input
                  type="file"
                  ref={fileInputRef}
                  onChange={handleImageChange}
                  className="hidden"
                  accept="image/*"
                />
              </div>
              {isEditing ? (
                <Input
                  name="name"
                  value={profile.name}
                  onChange={handleInputChange}
                  className="text-center font-bold text-2xl"
                  aria-label="User Name"
                />
              ) : (
                <h1 className="font-bold text-2xl text-primary">{profile.name}</h1>
              )}
            </CardHeader>
            <CardContent>
              {isEditing ? (
                <div className="space-y-4">
                  <div>
                    <Label htmlFor="age">Edad</Label>
                    <Input
                      id="age"
                      name="age"
                      value={profile.age}
                      onChange={handleInputChange}
                    />
                  </div>
                  <div>
                    <Label htmlFor="education">Grado de Estudio</Label>
                    <Input
                      id="education"
                      name="education"
                      value={profile.education}
                      onChange={handleInputChange}
                    />
                  </div>
                </div>
              ) : (
                <div className="space-y-2 text-center text-muted-foreground">
                    <p><span className="font-semibold text-foreground">{profile.age}</span> años</p>
                    <p>{profile.education}</p>
                </div>
              )}
                <AlertDialog open={showPasswordDialog} onOpenChange={setShowPasswordDialog}>
                  <AlertDialogContent>
                    <AlertDialogHeader>
                      <AlertDialogTitle>Verificación Requerida</AlertDialogTitle>
                      <AlertDialogDescription>
                        Por favor, introduce la contraseña para editar el perfil.
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <div className="space-y-2">
                      <Label htmlFor="password">Contraseña</Label>
                      <Input
                        id="password"
                        type="password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        onKeyDown={(e) => e.key === 'Enter' && handlePasswordCheck()}
                      />
                    </div>
                    <AlertDialogFooter>
                      <AlertDialogCancel onClick={() => setPassword("")}>Cancelar</AlertDialogCancel>
                      <AlertDialogAction onClick={handlePasswordCheck}>
                        <ShieldCheck className="mr-2 h-4 w-4" />
                        Confirmar
                      </AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
                
              <Button onClick={handleEditClick} className="w-full mt-6">
                {isEditing ? <><Save className="mr-2 h-4 w-4" /> Guardar Cambios</> : <><Edit className="mr-2 h-4 w-4" /> Editar Perfil</>}
              </Button>
            </CardContent>
          </Card>
        </div>
        <div className="md:col-span-2 space-y-6">
          <Card className="shadow-lg">
            <CardHeader>
              <CardTitle className="text-primary">Información Académica</CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="space-y-6">
                <li className="flex items-start">
                  <Clock className="w-6 h-6 mr-4 mt-1 text-primary" />
                  <div>
                    <p className="font-semibold">Horario</p>
                    <p className="text-muted-foreground">7:00 a 18:00 hrs</p>
                  </div>
                </li>
                <li className="flex items-start">
                  <BookOpen className="w-6 h-6 mr-4 mt-1 text-primary" />
                  <div>
                    <p className="font-semibold">Plan de Estudio</p>
                    <p className="text-muted-foreground">Plan Sábado</p>
                  </div>
                </li>
                <li className="flex items-start">
                  <Briefcase className="w-6 h-6 mr-4 mt-1 text-primary" />
                  <div>
                    <p className="font-semibold">Programa</p>
                    <p className="text-muted-foreground">Escuela de vacaciones 2025 segundo semestre</p>
                  </div>
                </li>
                <li className="flex items-start">
                  <GraduationCap className="w-6 h-6 mr-4 mt-1 text-primary" />
                  <div>
                    <p className="font-semibold">Docente</p>
                    <p className="text-muted-foreground">Lic. Marvin Mozcozo</p>
                  </div>
                </li>
              </ul>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );

    